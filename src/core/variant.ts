/**
 * One text, several audiences: the tree as one variant's reader gets it.
 *
 * This is the one place a variant is filtered. Every rendering takes the
 * filtered tree before it asks anything else of the chapter, so the contents
 * list, the footnotes, the reference list and its numbering, the slides and
 * the files a publish copies cannot disagree about what is in the variant.
 */

import { analyseEggs } from "./eggs";
import {
  hasClass,
  walkBlocks,
  walkInlines,
  type Block,
  type Chapter,
  type FootnoteDefinition,
  type Inline,
  type ListItem,
  type TableCell,
  type TableContent,
  type Video,
} from "./tree";

/**
 * The variant a document with no declared `variants:` publishes and exports
 * under.
 *
 * `C-x C-n` writes a document with no `variants:` at all
 * (`itd-2609051402191319` AC3), and the tutorial that starts there could not
 * be completed: `documentForPublish` refused every such document outright
 * (review round one, Fable F4). A document that names none is its own one
 * variant, so this is the name that single variant publishes and exports
 * under — an ordinary entry in `document.yaml`'s `variant_tokens:` map, the
 * same as any variant a document does declare, so it needs no change to the
 * shell's identity minting (`src-tauri/src/publish/mod.rs::mint_identity`)
 * or the site's link shape, which was never keyed by a variant's name in the
 * first place, only by its own opaque token (`iss-2609070642219301`).
 */
export const DEFAULT_VARIANT = "default";

/**
 * The variant to render, where the document may have named none.
 *
 * An undeclared variant is the default one, never "every variant": a marked
 * passage is left out on the screen exactly as it is left out at the link.
 */
export function variantOrDefault(name: string): string {
  return name === "" ? DEFAULT_VARIANT : name;
}

/** Whether a node marked with these names belongs to a variant. */
function belongs(names: readonly string[] | undefined, variant: string): boolean {
  return names === undefined || names.length === 0 || names.includes(variant);
}

/** Map a list, dropping nulls, and hand back the same list where nothing changed. */
function kept<T>(items: readonly T[], change: (item: T) => T | null): readonly T[] {
  let same = true;
  const out: T[] = [];
  for (const item of items) {
    const next = change(item);
    if (next !== item) same = false;
    if (next !== null) out.push(next);
  }
  return same ? items : out;
}

function inlineText(inlines: readonly Inline[]): string {
  return inlines.map((inline) => inline.text).join("");
}

/** What one pass over the tree takes out. */
interface Filter {
  readonly variant: string;
  /** Labels of the notes the variant left empty, whose marks go with them. */
  readonly emptied: ReadonlySet<string>;
}

function filterInlines(inlines: readonly Inline[], filter: Filter): readonly Inline[] {
  return kept(inlines, (inline) => {
    if (!belongs(inline.variants, filter.variant)) return null;
    if (inline.label !== undefined && filter.emptied.has(inline.label)) return null;
    const children = filterInlines(inline.children, filter);
    if (children === inline.children) return inline;
    // A picture is still there without its caption. Anything else emptied, a
    // note or a link among them, would leave a number or a gap that tells.
    if (inline.kind !== "image" && !showsSomething(children)) return null;
    return { ...inline, children, text: inlineText(children) };
  });
}

function filterRow(row: readonly TableCell[], filter: Filter): readonly TableCell[] {
  return kept(row, (cell) => {
    // An empty cell and never a missing one: a row keeps its columns.
    const inlines = belongs(cell.variants, filter.variant) ? filterInlines(cell.inlines, filter) : [];
    return inlines === cell.inlines ? cell : { ...cell, inlines, text: inlineText(inlines) };
  });
}

/** Whether a run would put anything at all on the page. */
function showsSomething(inlines: readonly Inline[]): boolean {
  for (const inline of walkInlines(inlines)) {
    if (inline.kind === "image") return true;
    if (inline.kind === "text" || inline.kind === "break") {
      if (inline.text.trim() !== "") return true;
    } else if (inline.children.length === 0) return true;
  }
  return false;
}

/** The lines of a run's innermost blocks, by the block that holds each. */
function linesOf(blocks: readonly Block[]): Map<number, Block> {
  const lines = new Map<number, Block>();
  for (const block of walkBlocks(blocks)) {
    if (block.children.length > 0 || block.items !== undefined) continue;
    for (let line = block.line; line <= block.endLine; line += 1) lines.set(line, block);
  }
  return lines;
}

/**
 * A `.video` block's sources, without those a filter took out or changed.
 *
 * The sources are read from the block's lines rather than from its children,
 * so a line goes when the child that held it is not there unaltered.
 */
function filterVideo(video: Video, before: readonly Block[], after: readonly Block[]): Video {
  const held = linesOf(before);
  const left = linesOf(after);
  const sources = video.sources.filter(({ line }) => left.get(line) === held.get(line));
  return { ...video, sources };
}

/** The changed inline content of a block, or null where nothing is left of it. */
function withInlines(block: Block, inlines: readonly Inline[]): Block | null {
  if (!showsSomething(inlines)) return null;
  const text = inlineText(inlines).trim();
  if (block.image === undefined) return { ...block, inlines, text };
  const picture = inlines.find((inline) => inline.kind === "image");
  if (picture === undefined) return null;
  return { ...block, inlines, text, image: { ...block.image, caption: picture.text.trim() } };
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

function filterTable(block: Block, table: TableContent, filter: Filter): Block {
  const head = kept(table.head, (row) => filterRow(row, filter));
  const body = kept(table.body, (row) => filterRow(row, filter));
  let next = block;
  if (head !== table.head || body !== table.body) {
    const text = [...head, ...body]
      .map((row) => row.map((cell) => cell.text).join(" | "))
      .join("\n");
    next = { ...next, table: { head, body }, text };
  }
  const written = block.captionInlines ?? [];
  const captionInlines = filterInlines(written, filter);
  if (captionInlines !== written) {
    const caption = inlineText(captionInlines).trim();
    const captioned = { ...next, caption, captionInlines };
    if (caption === "") {
      const bare: Mutable<Block> = captioned;
      delete bare.caption;
      delete bare.captionInlines;
      next = bare;
    } else next = captioned;
  }
  return next;
}

/**
 * One block as the variant holds it, or null where nothing of it is left.
 *
 * A block emptied by the filter goes too. An empty heading, quote or bullet
 * would show the reader that something was taken out, and where.
 */
function filterBlock(block: Block, filter: Filter): Block | null {
  if (!belongs(block.variants, filter.variant)) return null;

  const inlines = filterInlines(block.inlines, filter);
  if (inlines !== block.inlines) return withInlines(block, inlines);

  if (block.table !== undefined) return filterTable(block, block.table, filter);

  const children = filterBlocks(block.children, filter);
  if (children !== block.children) {
    const text = children.map((child) => child.text).join("\n");
    if (block.video !== undefined) {
      const video = filterVideo(block.video, block.children, children);
      return { ...block, children, text, video };
    }
    return children.length === 0 ? null : { ...block, children, text };
  }

  if (block.items !== undefined) {
    const items = kept<ListItem>(block.items, (item) => {
      const blocks = filterBlocks(item.blocks, filter);
      if (blocks === item.blocks) return item;
      return blocks.length === 0 ? null : { ...item, blocks };
    });
    if (items !== block.items) {
      const text = items.map((item) => item.blocks.map((held) => held.text).join(" ")).join("\n");
      return items.length === 0 ? null : { ...block, items, text };
    }
  }
  return block;
}

function filterBlocks(blocks: readonly Block[], filter: Filter): readonly Block[] {
  return kept(blocks, (block) => filterBlock(block, filter));
}

/** A run of blocks without the easter eggs of these ids. */
function withoutEggs(blocks: readonly Block[], ids: ReadonlySet<string>): readonly Block[] {
  return kept(blocks, (block) => {
    if (block.kind === "div" && hasClass(block, "egg") && ids.has(block.attributes.id ?? "")) {
      return null;
    }
    const children = withoutEggs(block.children, ids);
    const items = kept<ListItem>(block.items ?? [], (item) => {
      const held = withoutEggs(item.blocks, ids);
      if (held === item.blocks) return item;
      return held.length === 0 ? null : { ...item, blocks: held };
    });
    if (children !== block.children) return { ...block, children };
    if (block.items === undefined || items === block.items) return block;
    return items.length === 0 ? null : { ...block, items };
  });
}

/** Every note label a run of blocks refers to, wherever the mark sits. */
function labelsIn(blocks: readonly Block[], into: Set<string>): void {
  const read = (inlines: readonly Inline[]): void => {
    for (const inline of walkInlines(inlines)) {
      if (inline.label !== undefined) into.add(inline.label);
    }
  };
  for (const block of blocks) {
    read(block.inlines);
    read(block.captionInlines ?? []);
    labelsIn(block.children, into);
    for (const item of block.items ?? []) labelsIn(item.blocks, into);
    for (const row of [...(block.table?.head ?? []), ...(block.table?.body ?? [])]) {
      for (const cell of row) read(cell.inlines);
    }
  }
}

/** Every note label reachable from a run of blocks, through other notes too. */
function reachable(
  blocks: readonly Block[],
  footnotes: Footnotes,
): Set<string> {
  const found = new Set<string>();
  labelsIn(blocks, found);
  // A Set visits what is added while it is walked, so a note's own notes are
  // followed to the end, and two notes that refer to each other still stop.
  for (const label of found) labelsIn(footnotes[label]?.blocks ?? [], found);
  return found;
}

type Footnotes = Readonly<Record<string, FootnoteDefinition>>;

/** Map every note's blocks, and hand back the same record where nothing changed. */
function mapNotes(
  footnotes: Footnotes,
  change: (blocks: readonly Block[]) => readonly Block[],
): Footnotes {
  let same = true;
  // With no prototype, so that a label such as `__proto__` is a label.
  const out = Object.create(null) as Record<string, FootnoteDefinition>;
  for (const [label, definition] of Object.entries(footnotes)) {
    const blocks = change(definition.blocks);
    if (blocks !== definition.blocks) same = false;
    out[label] = blocks === definition.blocks ? definition : { ...definition, blocks };
  }
  return same ? footnotes : out;
}

/** A chapter without what is marked for others, and without marks of notes that left nothing. */
function withoutMarked(chapter: Chapter, variant: string): Chapter {
  const emptied = new Set<string>();
  for (;;) {
    const filter: Filter = { variant, emptied: new Set(emptied) };
    const blocks = filterBlocks(chapter.blocks, filter);
    const footnotes = mapNotes(chapter.footnotes, (held) => filterBlocks(held, filter));
    for (const [label, note] of Object.entries(footnotes)) {
      if (note.blocks.length === 0 && (chapter.footnotes[label]?.blocks.length ?? 0) > 0) {
        emptied.add(label);
      }
    }
    if (emptied.size > filter.emptied.size) continue;
    if (blocks === chapter.blocks && footnotes === chapter.footnotes) return chapter;
    return { ...chapter, blocks, footnotes };
  }
}

/**
 * The chapter without the notes and easter eggs that only a removed passage used.
 *
 * Each may hold the last mark of another, so this runs until nothing goes. What
 * nothing referred to in the first place stays, for the sidebar to name.
 */
function withoutOrphans(whole: Chapter, filtered: Chapter): Chapter {
  const used = reachable(whole.blocks, whole.footnotes);
  const { matched } = analyseEggs(whole);
  let chapter = filtered;
  for (;;) {
    const left = reachable(chapter.blocks, chapter.footnotes);
    const notes = Object.entries(chapter.footnotes);
    const held = notes.filter(([label]) => left.has(label) || !used.has(label));
    if (held.length < notes.length) {
      const footnotes = Object.create(null) as Record<string, FootnoteDefinition>;
      for (const [label, note] of held) footnotes[label] = note;
      chapter = { ...chapter, footnotes };
    }
    const orphaned = new Set(analyseEggs(chapter).orphanBlocks.filter((id) => matched.has(id)));
    if (orphaned.size === 0) return chapter;
    const next: Chapter = {
      ...chapter,
      blocks: withoutEggs(chapter.blocks, orphaned),
      footnotes: mapNotes(chapter.footnotes, (blocks) => withoutEggs(blocks, orphaned)),
    };
    if (next.blocks === chapter.blocks && next.footnotes === chapter.footnotes) return chapter;
    chapter = next;
  }
}

/**
 * A chapter with everything outside one variant gone.
 *
 * Whatever is marked goes whole, with what it holds. A footnote goes when its
 * last mark went with a removed passage, since its text belongs to that
 * passage, and an easter egg goes with its marker. A note nothing refers to
 * stays, since no variant took it out.
 *
 * `null` names no variant and changes nothing. A chapter with nothing to
 * remove is handed back as it is.
 */
export function chapterInVariant(chapter: Chapter, variant: string | null): Chapter {
  if (variant === null) return chapter;
  const filtered = withoutMarked(chapter, variant);
  return filtered === chapter ? chapter : withoutOrphans(chapter, filtered);
}
