/**
 * One text, several audiences: the tree as one variant's reader gets it.
 *
 * This is the one place a variant is filtered. Every rendering takes the
 * filtered tree before it asks anything else of the chapter, so the contents
 * list, the footnotes, the reference list and its numbering, the slides and
 * the files a publish copies cannot disagree about what is in the variant.
 */

import {
  walkInlines,
  type Block,
  type Chapter,
  type FootnoteDefinition,
  type Inline,
  type ListItem,
  type TableCell,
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

function filterInlines(inlines: readonly Inline[], variant: string): readonly Inline[] {
  return kept(inlines, (inline) => {
    if (!belongs(inline.variants, variant)) return null;
    const children = filterInlines(inline.children, variant);
    return children === inline.children
      ? inline
      : { ...inline, children, text: inlineText(children) };
  });
}

function filterRow(row: readonly TableCell[], variant: string): readonly TableCell[] {
  return kept(row, (cell) => {
    const inlines = filterInlines(cell.inlines, variant);
    return inlines === cell.inlines ? cell : { ...cell, inlines, text: inlineText(inlines) };
  });
}

function filterBlock(block: Block, variant: string): Block | null {
  if (!belongs(block.variants, variant)) return null;

  const inlines = filterInlines(block.inlines, variant);
  if (inlines !== block.inlines) return { ...block, inlines, text: inlineText(inlines).trim() };

  const children = filterBlocks(block.children, variant);
  if (children !== block.children) {
    return { ...block, children, text: children.map((child) => child.text).join("\n") };
  }

  if (block.items !== undefined) {
    const items = kept<ListItem>(block.items, (item) => {
      const blocks = filterBlocks(item.blocks, variant);
      return blocks === item.blocks ? item : { ...item, blocks };
    });
    if (items !== block.items) {
      const text = items.map((item) => item.blocks.map((held) => held.text).join(" ")).join("\n");
      return { ...block, items, text };
    }
  }

  if (block.table !== undefined) {
    const head = kept(block.table.head, (row) => filterRow(row, variant));
    const body = kept(block.table.body, (row) => filterRow(row, variant));
    if (head !== block.table.head || body !== block.table.body) {
      const text = [...head, ...body]
        .map((row) => row.map((cell) => cell.text).join(" | "))
        .join("\n");
      return { ...block, table: { head, body }, text };
    }
  }
  return block;
}

function filterBlocks(blocks: readonly Block[], variant: string): readonly Block[] {
  return kept(blocks, (block) => filterBlock(block, variant));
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
  footnotes: Readonly<Record<string, FootnoteDefinition>>,
): Set<string> {
  const found = new Set<string>();
  labelsIn(blocks, found);
  // A Set visits what is added while it is walked, so a note's own notes are
  // followed to the end, and two notes that refer to each other still stop.
  for (const label of found) labelsIn(footnotes[label]?.blocks ?? [], found);
  return found;
}

/**
 * A chapter with everything outside one variant gone.
 *
 * A marked block or span goes whole, with what it holds. A footnote goes when
 * its last mark went with a removed passage: its text belongs to that passage.
 * A note nothing refers to stays, since no variant took it out.
 *
 * `null` names no variant and changes nothing. A chapter with nothing to
 * remove is handed back as it is.
 */
export function chapterInVariant(chapter: Chapter, variant: string | null): Chapter {
  if (variant === null) return chapter;
  const blocks = filterBlocks(chapter.blocks, variant);

  const filtered: Record<string, FootnoteDefinition> = {};
  let changed = blocks !== chapter.blocks;
  for (const [label, definition] of Object.entries(chapter.footnotes)) {
    const held = filterBlocks(definition.blocks, variant);
    if (held !== definition.blocks) changed = true;
    filtered[label] = held === definition.blocks ? definition : { ...definition, blocks: held };
  }
  if (!changed) return chapter;

  const before = reachable(chapter.blocks, chapter.footnotes);
  const after = reachable(blocks, filtered);
  const footnotes = Object.fromEntries(
    Object.entries(filtered).filter(([label]) => after.has(label) || !before.has(label)),
  );
  return { ...chapter, blocks, footnotes };
}
