/**
 * Chapter text to the document tree.
 *
 * One parse, on markdown-it 14, configured for the canon of
 * `05-internals.md` section 3 and nothing else. Every rendering — the article,
 * the deck, the Typst source — is a function of what this returns, so a
 * difference between two renderings is a difference in a renderer and never in
 * how the file was read.
 *
 * The instance itself, with the fenced-div and citation rules that are
 * Editor's own, is `markdown.ts`; this module turns its tokens into the tree.
 *
 * The parse never writes, and never rewrites what it read: attributes are kept
 * as written, and every block carries the byte span it came from.
 */

import type { Token } from "markdown-it";

import { markdown } from "./markdown";
import {
  INLINE_NOTE_PREFIX,
  UNRESOLVED_VARIANT,
  className,
  emptyAttributes,
  isMarked,
  pairName,
  parseAttributes,
  walkInlines,
  WRITTEN_MARK,
  type Attributes,
  type Block,
  type BlockKind,
  type Chapter,
  type FootnoteDefinition,
  type FrontMatter,
  type Inline,
  type InlineKind,
  type ListItem,
  type MarkFault,
  type Span,
  type TableCell,
  type TableContent,
  type Video,
  type VideoRole,
  type VideoSource,
} from "./tree";


/**
 * The roles a `.video` source line may name, in the order they are tried.
 *
 * The order is the brief's — site, then gated, then local, then the plain
 * public address — and the list is typed as [`VideoRole`], so a role added to
 * the tree's own type and not to this list is a compile error rather than a
 * silently unread source line.
 */
const VIDEO_ROLES: readonly VideoRole[] = ["site", "gated", "local", "remote"];

/** Where each line begins and ends, in UTF-8 bytes. */
interface LineTable {
  readonly lines: readonly string[];
  /** Byte offset of the first character of each line. */
  readonly starts: readonly number[];
  /** Byte offset just past the last character of each line, newline excluded. */
  readonly ends: readonly number[];
}

/** How many UTF-8 bytes one code point at `index` takes. */
function unitBytes(text: string, index: number): number {
  const code = text.charCodeAt(index);
  if (code < 0x80) return 1;
  if (code < 0x800) return 2;
  // A surrogate pair is four bytes across two code units, so each unit is two.
  return code >= 0xd800 && code <= 0xdfff ? 2 : 3;
}

/** The UTF-8 byte length of `source` between two code-unit indexes. */
function bytesBetween(source: string, from: number, to: number): number {
  let bytes = 0;
  for (let index = from; index < to; index += 1) bytes += unitBytes(source, index);
  return bytes;
}

/**
 * Measure every line of the source once.
 *
 * A line ends at `\r\n`, at a lone `\r`, or at `\n`, because markdown-it
 * breaks on all three. Counting only `\n` would put every span after a stray
 * carriage return one line out, and a span that names the wrong line is worse
 * than no span at all.
 */
function lineTable(source: string): LineTable {
  const lines: string[] = [];
  const starts: number[] = [];
  const ends: number[] = [];
  let offset = 0;
  let index = 0;
  for (;;) {
    let cursor = index;
    while (
      cursor < source.length &&
      source[cursor] !== "\n" &&
      source[cursor] !== "\r"
    ) {
      cursor += 1;
    }
    lines.push(source.slice(index, cursor));
    starts.push(offset);
    offset += bytesBetween(source, index, cursor);
    ends.push(offset);
    if (cursor >= source.length) break;
    // The break itself is the file's, not a line's, and every form of it is
    // ASCII: one byte per character.
    let after = cursor + 1;
    if (source[cursor] === "\r" && source[after] === "\n") after += 1;
    offset += after - cursor;
    index = after;
  }
  return { lines, starts, ends };
}

/** What one parse needs to hand to every step of the walk. */
interface ParseContext {
  readonly table: LineTable;
  readonly footnotes: Record<string, FootnoteDefinition>;
  readonly env: FootnoteEnv;
  /** Every token whose attributes the tree took, which is what makes a mark count. */
  readonly read: Set<Token>;
}

/** The shape `markdown-it-footnote` leaves in the parse environment. */
interface FootnoteEnv {
  footnotes?: {
    list?: { label?: string; content?: string; tokens?: Token[]; owner?: Token }[];
  };
}

/** Where a block sits: its byte span and its one-based first and last lines. */
interface Range {
  readonly span: Span;
  readonly line: number;
  readonly endLine: number;
}

/**
 * The range of the source lines `[from, to)`.
 *
 * Trailing blank lines are left out, so a block's span is the text the author
 * wrote and the blank line after it belongs to no block. `to` is exclusive, as
 * markdown-it's own line maps are.
 */
function rangeOfLines(table: LineTable, from: number, to: number): Range {
  const start = table.starts[from] ?? 0;
  let last = Math.min(to, table.lines.length) - 1;
  while (last > from && (table.lines[last] ?? "").trim() === "") last -= 1;
  const end = table.ends[last] ?? start;
  return {
    span: { start, end: Math.max(start, end) },
    line: from + 1,
    endLine: Math.max(from, last) + 1,
  };
}

/** The line map of a token, or the fallback when it carries none. */
function mapOf(token: Token, fallback: [number, number]): [number, number] {
  const map = token.map;
  return map === null ? fallback : [map[0], map[1]];
}

/**
 * markdown-it's attribute list as the tree's attribute shape.
 *
 * `src`, `alt` and `title` are Markdown's own syntax rather than an attribute
 * block, and the tree carries them on the image itself, so they are left out
 * of "the attributes, exactly as written".
 */
const SYNTAX_ATTRIBUTES = ["src", "alt", "title", "href"];

function attributesOf(token: Token): Attributes {
  const list = token.attrs;
  if (list === null) return emptyAttributes();
  let id: string | null = null;
  const classes: string[] = [];
  const pairs: Record<string, string> = {};
  for (const [written, value] of list) {
    const name = pairName(written);
    if (name === "id") id = value;
    else if (name === "variant" && pairs[name] !== undefined) pairs[name] = shared(pairs[name], value);
    else if (name === "class") classes.push(...value.split(/\s+/).filter(Boolean).map(className));
    else if (!SYNTAX_ATTRIBUTES.includes(name)) pairs[name] = value;
  }
  return { id, classes, pairs };
}

/** The names two marks on one node share: both have to hold, so only these see it. */
function shared(first: string, second: string): string {
  const names = second.split(/\s+/);
  return first.split(/\s+/).filter((name) => names.includes(name)).join(" ");
}

/** A token's attributes, noted as read into the tree. */
function take(token: Token, context: ParseContext): Attributes {
  context.read.add(token);
  return attributesOf(token);
}

/**
 * A fenced div's attributes.
 *
 * `markdown-it-attrs` reads a `{...}` fence and moves it onto the token, which
 * leaves `info` empty; a fence written Pandoc's other way, `::: notes`, keeps
 * its info and means the class of that name. Either may come with the other,
 * as in `::: notes {.variant variant="talk"}`, and then both hold.
 */
function divAttributes(token: Token, context: ParseContext): Attributes {
  const info = token.info.trim();
  const moved = take(token, context);
  if (info === "") return moved;
  const written = info.startsWith("{")
    ? parseAttributes(info)
    : { id: null, classes: info.split(/\s+/).filter(Boolean).map(className), pairs: {} };
  return mergeAttributes(written, moved);
}

/**
 * The variant names an attribute set declares.
 *
 * Three cases, and they are not the same thing. No mark at all is "every
 * variant", and reads as the empty list. `.variant variant="talk"` is
 * that one variant. `.variant variant=""` — the form the palette inserts, with
 * the name still to be typed — is marked but unresolved: it belongs to no
 * variant yet, and rendering it into every variant would publish text the
 * author had not finished addressing. That case reads as [`UNRESOLVED_VARIANT`],
 * a name no author can write, so it matches nothing.
 */
function variantsOf(attributes: Attributes): string[] {
  if (!isMarked(attributes)) return [];
  const named = (attributes.pairs["variant"] ?? "").split(/\s+/).filter(Boolean);
  return named.length === 0 ? [UNRESOLVED_VARIANT] : named;
}

/** The `variants` of a node that says so only when the author marked it. */
function markOf(token: Token | undefined, context: ParseContext): { variants?: string[] } {
  const variants = token === undefined ? [] : variantsOf(take(token, context));
  return variants.length === 0 ? {} : { variants };
}

/** Whether anything in a run is marked for a variant. */
function holdsMark(inlines: readonly Inline[]): boolean {
  for (const inline of walkInlines(inlines)) {
    if ((inline.variants ?? []).length > 0) return true;
  }
  return false;
}

/** A record of notes with nothing in it, a label such as `__proto__` included. */
function noNotes(): Record<string, FootnoteDefinition> {
  return Object.create(null) as Record<string, FootnoteDefinition>;
}

/** The plain text of a list of inline nodes. */
function textOf(inlines: readonly Inline[]): string {
  return inlines.map((inline) => inline.text).join("");
}

/** The inline kind a markdown-it token opens, if the tree names one. */
const INLINE_CONTAINERS: Readonly<Record<string, InlineKind>> = {
  em: "emphasis",
  strong: "strong",
  s: "strike",
  link: "link",
  span: "span",
};

/** Convert one run of inline tokens into inline nodes. */
function inlinesFrom(
  tokens: readonly Token[],
  context: ParseContext,
): Inline[] {
  const nodes: Inline[] = [];
  const stack: { node: Inline; children: Inline[] }[] = [];
  const push = (node: Inline): void => {
    const top = stack[stack.length - 1];
    if (top === undefined) nodes.push(node);
    else top.children.push(node);
  };

  for (const token of tokens) {
    const container = INLINE_CONTAINERS[token.type.replace(/_(open|close)$/, "")];
    if (token.nesting === 1 && container !== undefined) {
      const attributes = take(token, context);
      const children: Inline[] = [];
      const node: Inline = {
        kind: container,
        text: "",
        attributes,
        children,
        ...(token.attrGet("href") !== null ? { href: token.attrGet("href") ?? "" } : {}),
        ...(token.attrGet("title") !== null ? { title: token.attrGet("title") ?? "" } : {}),
        ...(container === "span" ? { variants: variantsOf(attributes) } : markOf(token, context)),
      };
      stack.push({ node, children });
      continue;
    }
    if (token.nesting === -1 && container !== undefined) {
      const top = stack.pop();
      if (top === undefined) continue;
      push({ ...top.node, text: textOf(top.children), children: top.children });
      continue;
    }
    switch (token.type) {
      case "text":
        push({ kind: "text", text: token.content, attributes: emptyAttributes(), children: [] });
        break;
      case "code_inline":
        push({
          kind: "code",
          text: token.content,
          attributes: emptyAttributes(),
          children: [],
          ...markOf(token, context),
        });
        break;
      case "softbreak":
      case "hardbreak":
        push({ kind: "break", text: "\n", attributes: emptyAttributes(), children: [] });
        break;
      case "html_inline":
        push({ kind: "html", text: token.content, attributes: emptyAttributes(), children: [] });
        break;
      case "image": {
        const children = inlinesFrom(token.children ?? [], context);
        const mark = markOf(token, context);
        push({
          kind: "image",
          // The alt text is the caption, and it is inline content of its own:
          // the examples write a citation inside one. As written, except where
          // it holds a mark, whose markup is no part of the caption.
          text: holdsMark(children) || mark.variants ? textOf(children) : token.content,
          attributes: attributesOf(token),
          children,
          ...mark,
          src: token.attrGet("src") ?? "",
          title: token.attrGet("title") ?? "",
        });
        break;
      }
      case "citation": {
        const meta = token.meta as { keys?: string[]; locator?: string } | null;
        push({
          kind: "citation",
          text: token.content,
          attributes: emptyAttributes(),
          children: [],
          keys: meta?.keys ?? [],
          locator: meta?.locator ?? "",
        });
        break;
      }
      case "footnote_ref": {
        const meta = token.meta as { id?: number; label?: string } | null;
        if (meta?.label !== undefined) {
          push({
            kind: "footnote-reference",
            text: `[^${meta.label}]`,
            attributes: emptyAttributes(),
            children: [],
            label: meta.label,
          });
          break;
        }
        const id = meta?.id ?? -1;
        const entry = context.env.footnotes?.list?.[id];
        const children = inlinesFrom(entry?.tokens ?? [], context);
        // An inline note has no label the author wrote, so markdown-it's index
        // is all there is. It is given a label space of its own, because `1`
        // is also a perfectly ordinary label for an author's own `[^1]`, and
        // two different notes must never answer to one name.
        push({
          kind: "footnote-inline",
          text: textOf(children),
          attributes: emptyAttributes(),
          children,
          ...markOf(entry?.owner, context),
          label: `${INLINE_NOTE_PREFIX}${String(id)}`,
        });
        break;
      }
      default:
        break;
    }
  }
  // An unclosed container still carries what it holds.
  while (stack.length > 0) {
    const top = stack.pop();
    if (top !== undefined) {
      push({ ...top.node, text: textOf(top.children), children: top.children });
    }
  }
  return nodes;
}

/** The index of the token that closes the container opened at `open`. */
function closeOf(tokens: readonly Token[], open: number, end: number): number {
  let depth = 0;
  for (let index = open; index < end; index += 1) {
    depth += tokens[index]?.nesting ?? 0;
    if (depth === 0) return index;
  }
  return end - 1;
}

/** A cell's alignment, from the inline style markdown-it puts on it. */
function alignOf(token: Token): "left" | "center" | "right" | null {
  const style = token.attrGet("style") ?? "";
  if (style.includes("right")) return "right";
  if (style.includes("center")) return "center";
  if (style.includes("left")) return "left";
  return null;
}

/** Read a table's head and body rows. */
function tableFrom(
  tokens: readonly Token[],
  from: number,
  to: number,
  context: ParseContext,
): TableContent {
  const head: TableCell[][] = [];
  const body: TableCell[][] = [];
  let inHead = false;
  let row: TableCell[] | null = null;
  for (let index = from; index < to; index += 1) {
    const token = tokens[index];
    if (token === undefined) continue;
    if (token.type === "thead_open") inHead = true;
    else if (token.type === "thead_close") inHead = false;
    else if (token.type === "tr_open") row = [];
    else if (token.type === "tr_close") {
      if (row !== null) (inHead ? head : body).push(row);
      row = null;
    } else if (token.type === "th_open" || token.type === "td_open") {
      const inline = tokens[index + 1];
      const inlines =
        inline?.type === "inline" ? inlinesFrom(inline.children ?? [], context) : [];
      row?.push({
        inlines,
        text: textOf(inlines),
        align: alignOf(token),
        header: token.type === "th_open",
        ...markOf(token, context),
      });
    }
  }
  return { head, body };
}

/**
 * Read the `- role: reference` lines of a `.video` div from its own source.
 *
 * `first` is the one-based line the source starts on. A variant mark that
 * closes a line is the item's, and no part of the reference; any other braces
 * are the reference's own.
 */
function videoFrom(attributes: Attributes, source: string, first: number): Video {
  const sources: VideoSource[] = [];
  for (const [at, line] of source.split("\n").entries()) {
    const match = /^\s*[-+*]\s+([A-Za-z][\w-]*)\s*:\s*(.*)$/.exec(line);
    if (match === null) continue;
    const role = match[1] ?? "";
    sources.push({
      role,
      reference: (match[2] ?? "")
        .replace(/\s*\{[^{}]*\}\s*$/, (braces) => (WRITTEN_MARK.test(braces) ? "" : braces))
        .trim(),
      known: (VIDEO_ROLES as readonly string[]).includes(role),
      line: first + at,
    });
  }
  return {
    poster: attributes.pairs["poster"] ?? null,
    caption: attributes.pairs["caption"] ?? null,
    sources,
  };
}

/** The text between `<!--` and `-->`, or null when the block is not a comment. */
function commentText(html: string): string | null {
  const match = /^\s*<!--([\s\S]*?)-->\s*$/.exec(html);
  return match === null ? null : (match[1] ?? "").trim();
}

/** What a block belongs to: its own mark, else what the block around it says. */
function variantsWithin(attributes: Attributes, inherited: readonly string[]): readonly string[] {
  const declared = variantsOf(attributes);
  return declared.length > 0 ? declared : inherited;
}

/**
 * Build one block, with the fields its kind needs and no others.
 *
 * `variants` is what the block around it belongs to. A mark on the block
 * itself wins, whatever its kind: the author who marks a heading or a picture
 * means it, and a mark that is ignored publishes what it was hiding.
 */
function makeBlock(
  kind: BlockKind,
  range: Range,
  variants: readonly string[],
  extra: Partial<Block>,
): Block {
  return {
    kind,
    attributes: emptyAttributes(),
    span: range.span,
    line: range.line,
    endLine: range.endLine,
    variants: variantsWithin(extra.attributes ?? emptyAttributes(), variants),
    text: "",
    inlines: [],
    children: [],
    ...extra,
  };
}

/**
 * Walk a run of block tokens into blocks.
 *
 * `variants` is what the enclosing div declared: a block inside a variant div
 * belongs to that variant unless it says otherwise, which is what lets a
 * Section live in one variant alone.
 */
function blocksFrom(
  tokens: readonly Token[],
  from: number,
  to: number,
  context: ParseContext,
  variants: readonly string[],
): Block[] {
  const blocks: Block[] = [];
  let index = from;
  while (index < to) {
    const token = tokens[index];
    if (token === undefined) break;
    switch (token.type) {
      case "heading_open": {
        const inline = tokens[index + 1];
        const close = closeOf(tokens, index, to);
        const [start, end] = mapOf(token, [0, 0]);
        const inlines =
          inline?.type === "inline" ? inlinesFrom(inline.children ?? [], context) : [];
        blocks.push(
          makeBlock("heading", rangeOfLines(context.table, start, end), variants, {
            attributes: take(token, context),
            level: Number(token.tag.slice(1)) || 1,
            inlines,
            text: textOf(inlines).trim(),
          }),
        );
        index = close + 1;
        break;
      }
      case "paragraph_open": {
        const inline = tokens[index + 1];
        const close = closeOf(tokens, index, to);
        const [start, end] = mapOf(token, [0, 0]);
        const inlines =
          inline?.type === "inline" ? inlinesFrom(inline.children ?? [], context) : [];
        const range = rangeOfLines(context.table, start, end);
        const paragraph = take(token, context);
        const picture = onlyImage(inlines);
        // A mark after a space or on the next line is the paragraph's, and the
        // paragraph is the picture. Where both are marked the paragraph stays,
        // so that each mark holds on its own.
        const only =
          picture !== null && isMarked(paragraph) && isMarked(picture.attributes) ? null : picture;
        if (only !== null) {
          blocks.push(
            makeBlock("image", range, variants, {
              attributes: isMarked(paragraph)
                ? mergeAttributes(paragraph, only.attributes)
                : only.attributes,
              inlines,
              text: only.text,
              image: {
                src: only.src ?? "",
                caption: only.text,
                credit: only.title ?? "",
              },
            }),
          );
        } else {
          blocks.push(
            makeBlock("paragraph", range, variants, {
              attributes: paragraph,
              inlines,
              text: textOf(inlines),
            }),
          );
        }
        index = close + 1;
        break;
      }
      case "div_open": {
        const close = closeOf(tokens, index, to);
        const attributes = divAttributes(token, context);
        const inherited = variantsWithin(attributes, variants);
        const children = blocksFrom(tokens, index + 1, close, context, inherited);
        const [start, end] = mapOf(token, [0, 0]);
        const range = rangeOfLines(context.table, start, end);
        const source = context.table.lines.slice(start, end).join("\n");
        blocks.push(
          makeBlock("div", range, inherited, {
            attributes,
            children,
            text: children.map((child) => child.text).join("\n"),
            ...(attributes.classes.includes("video")
              ? { video: videoFrom(attributes, source, start + 1) }
              : {}),
          }),
        );
        index = close + 1;
        break;
      }
      case "blockquote_open": {
        const close = closeOf(tokens, index, to);
        const attributes = take(token, context);
        const inherited = variantsWithin(attributes, variants);
        const children = blocksFrom(tokens, index + 1, close, context, inherited);
        const [start, end] = mapOf(token, [0, 0]);
        blocks.push(
          makeBlock("quote", rangeOfLines(context.table, start, end), variants, {
            attributes,
            children,
            text: children.map((child) => child.text).join("\n"),
          }),
        );
        index = close + 1;
        break;
      }
      case "bullet_list_open":
      case "ordered_list_open": {
        const close = closeOf(tokens, index, to);
        const attributes = take(token, context);
        const inherited = variantsWithin(attributes, variants);
        const items: ListItem[] = [];
        let cursor = index + 1;
        while (cursor < close) {
          const item = tokens[cursor];
          if (item?.type === "list_item_open") {
            const itemClose = closeOf(tokens, cursor, close);
            const own = variantsWithin(take(item, context), inherited);
            items.push({
              blocks: blocksFrom(tokens, cursor + 1, itemClose, context, own),
            });
            cursor = itemClose + 1;
          } else {
            cursor += 1;
          }
        }
        const [start, end] = mapOf(token, [0, 0]);
        blocks.push(
          makeBlock("list", rangeOfLines(context.table, start, end), variants, {
            attributes,
            ordered: token.type === "ordered_list_open",
            items,
            text: items
              .map((item) => item.blocks.map((block) => block.text).join(" "))
              .join("\n"),
          }),
        );
        index = close + 1;
        break;
      }
      case "table_open": {
        const close = closeOf(tokens, index, to);
        const table = tableFrom(tokens, index, close, context);
        const [start, end] = mapOf(token, [0, 0]);
        blocks.push(
          makeBlock("table", rangeOfLines(context.table, start, end), variants, {
            attributes: take(token, context),
            table,
            text: [...table.head, ...table.body]
              .map((row) => row.map((cell) => cell.text).join(" | "))
              .join("\n"),
          }),
        );
        index = close + 1;
        break;
      }
      case "footnote_reference_open": {
        const close = closeOf(tokens, index, to);
        const inherited = variantsWithin(take(token, context), variants);
        const children = blocksFrom(tokens, index + 1, close, context, inherited);
        const meta = token.meta as { label?: string } | null;
        const label = meta?.label ?? "";
        // A definition with nothing in it is still a definition: the label is
        // spoken for, and a reference to it is resolved rather than dangling.
        // Its span is the definition line the token names.
        const first = children[0];
        const last = children[children.length - 1];
        const [openLine, closeLine] = mapOf(token, [0, 0]);
        const empty = rangeOfLines(context.table, openLine, closeLine);
        context.footnotes[label] =
          first === undefined || last === undefined
            ? {
                label,
                span: empty.span,
                line: empty.line,
                blocks: [],
                inline: false,
              }
            : {
                label,
                span: { start: first.span.start, end: last.span.end },
                line: first.line,
                blocks: children,
                inline: false,
              };
        index = close + 1;
        break;
      }
      case "fence":
      case "code_block": {
        const [start, end] = mapOf(token, [0, 0]);
        blocks.push(
          makeBlock("code", rangeOfLines(context.table, start, end), variants, {
            attributes: take(token, context),
            info: token.info.trim(),
            text: token.content,
          }),
        );
        index += 1;
        break;
      }
      case "hr": {
        const [start, end] = mapOf(token, [0, 0]);
        blocks.push(
          makeBlock("rule", rangeOfLines(context.table, start, end), variants, {
            attributes: take(token, context),
          }),
        );
        index += 1;
        break;
      }
      case "html_block": {
        const [start, end] = mapOf(token, [0, 0]);
        const comment = commentText(token.content);
        blocks.push(
          makeBlock(
            comment === null ? "html" : "comment",
            rangeOfLines(context.table, start, end),
            variants,
            {
              text: token.content.trimEnd(),
              ...(comment === null ? {} : { comment }),
            },
          ),
        );
        index += 1;
        break;
      }
      default:
        index += 1;
        break;
    }
  }
  return fold(blocks);
}

/** The single image a paragraph holds, when that is all it holds. */
function onlyImage(inlines: readonly Inline[]): Inline | null {
  const meaningful = inlines.filter(
    (inline) => !(inline.kind === "break" || (inline.kind === "text" && inline.text.trim() === "")),
  );
  const first = meaningful[0];
  return meaningful.length === 1 && first?.kind === "image" ? first : null;
}

/** Whether two blocks may become one: not where each is marked for other variants. */
function mayJoin(first: Block, second: Block): boolean {
  return (
    first.variants.join(" ") === second.variants.join(" ") ||
    !isMarked(first.attributes) ||
    !isMarked(second.attributes)
  );
}

/** A caption's inline content, without the `: ` that opens it. */
function captionOf(inlines: readonly Inline[]): readonly Inline[] {
  const [first, ...rest] = inlines;
  return first?.kind === "text"
    ? [{ ...first, text: first.text.replace(/^:\s*/, "") }, ...rest]
    : inlines;
}

/**
 * Two attribute sets, the later one winning where they name the same thing.
 *
 * Two marks are the exception: neither wins, and the node belongs to the
 * variants both name.
 */
function mergeAttributes(first: Attributes, second: Attributes): Attributes {
  const pairs = { ...first.pairs, ...second.pairs };
  if (isMarked(first) && isMarked(second)) {
    pairs["variant"] = shared(first.pairs["variant"] ?? "", second.pairs["variant"] ?? "");
  }
  return {
    id: second.id ?? first.id,
    classes: [...new Set([...first.classes, ...second.classes])],
    pairs,
  };
}

/**
 * The two joins the canon asks for, applied to a finished run of blocks.
 *
 * A **chapter title** that runs to two lines is one heading: a level-one
 * heading immediately followed by another level-one heading, with no blank
 * line between, folds into one. Only level one. The brief writes the rule for
 * a title, and `## One` above `## Two` is two Sections, not one Section named
 * "One Two" — folding those would silently lose a slide.
 *
 * A paragraph beginning `: ` immediately after a table is that table's
 * caption, which is how the canon writes one. **One** caption: a second `: `
 * paragraph after the same table is a paragraph, because a table has one
 * caption and the second would otherwise quietly replace the first.
 *
 * Both folds keep the attributes of both parts, the second line's winning
 * where the two name the same class or key, so `## Interlude\n## continued
 * {.divider}` is a divider.
 *
 * Neither fold joins what is marked for different variants, because one block
 * can only go to one of them. A mark on one part alone marks the whole, as any
 * other attribute there does: half a title would tell the other half's reader
 * that something was taken out.
 */
function fold(blocks: readonly Block[]): Block[] {
  const folded: Block[] = [];
  /** Which tables already carry a caption, by their place in `folded`. */
  const captioned = new Set<number>();
  for (const block of blocks) {
    const at = folded.length - 1;
    const previous = folded[at];
    if (
      previous !== undefined &&
      previous.kind === "heading" &&
      block.kind === "heading" &&
      previous.level === 1 &&
      block.level === 1 &&
      block.line === previous.endLine + 1 &&
      mayJoin(previous, block)
    ) {
      folded[at] = {
        ...previous,
        attributes: mergeAttributes(previous.attributes, block.attributes),
        variants: variantsWithin(block.attributes, previous.variants),
        text: `${previous.text} ${block.text}`.trim(),
        inlines: [
          ...previous.inlines,
          { kind: "text", text: " ", attributes: emptyAttributes(), children: [] },
          ...block.inlines,
        ],
        span: { start: previous.span.start, end: block.span.end },
        endLine: block.endLine,
      };
      continue;
    }
    if (
      previous !== undefined &&
      previous.kind === "table" &&
      !captioned.has(at) &&
      block.kind === "paragraph" &&
      /^:\s/.test(block.text) &&
      mayJoin(previous, block)
    ) {
      captioned.add(at);
      folded[at] = {
        ...previous,
        attributes: mergeAttributes(previous.attributes, block.attributes),
        variants: variantsWithin(block.attributes, previous.variants),
        caption: block.text.replace(/^:\s*/, "").trim(),
        captionInlines: captionOf(block.inlines),
        span: { start: previous.span.start, end: block.span.end },
        endLine: block.endLine,
      };
      continue;
    }
    folded.push(block);
  }
  return folded;
}

/** A YAML mapping key, which is what a metadata block's first line must be. */
const YAML_KEY = /^(?:%|[^\s#][^:]*:(?:\s|$))/;

/**
 * The chapter's YAML front matter, when it opens with one — Pandoc's rule.
 *
 * Pandoc reads a metadata block as `---` on the first line, a YAML object, and
 * `---` or `...` on a line of its own; **the opening `---` may not be followed
 * by a blank line**. That last clause is the one that matters here, because a
 * chapter may open with a slide split, which is also `---`, and the canon
 * writes a split with a blank line after it. Without the rule, a chapter that
 * opens with a split and splits again later loses everything between the two:
 * the first slide is read as metadata and disappears.
 *
 * One tightening beyond Pandoc: the first line inside must look like a YAML
 * mapping key or a directive. Pandoc would read `---\n# Title\n---`
 * as metadata and then fail on it as YAML; a chapter is worth more than a
 * failure, so it is read as the Markdown it plainly is.
 */
function frontMatterOf(table: LineTable): FrontMatter | null {
  if ((table.lines[0] ?? "").trim() !== "---") return null;
  const opening = (table.lines[1] ?? "").trim();
  if (opening === "") return null;
  if (opening === "---" || opening === "...") return null;
  if (!YAML_KEY.test(opening)) return null;
  for (let line = 1; line < table.lines.length; line += 1) {
    const text = (table.lines[line] ?? "").trim();
    if (text === "---" || text === "...") {
      return {
        text: table.lines.slice(1, line).join("\n"),
        span: rangeOfLines(table, 0, line + 1).span,
      };
    }
  }
  return null;
}

/**
 * Parse one chapter.
 *
 * The source is never rewritten: front matter is blanked out for markdown-it
 * so that every line number still names the line it names in the file, and
 * every span indexes the file's own bytes.
 */
export function parseChapter(source: string): Chapter {
  const table = lineTable(source);
  const frontMatter = frontMatterOf(table);
  const skipped = frontMatter === null ? 0 : countLines(frontMatter.text) + 2;
  const body =
    skipped === 0
      ? source
      : "\n".repeat(skipped) + table.lines.slice(skipped).join("\n");

  const env: FootnoteEnv = {};
  const tokens = markdown.parse(body, env);
  const context: ParseContext = { table, footnotes: noNotes(), env, read: new Set() };
  const blocks = blocksFrom(tokens, 0, tokens.length, context, []);

  const markFaults = markFaultsIn(tokens, context, skipped);
  return {
    source,
    frontMatter,
    blocks,
    footnotes: context.footnotes,
    ...(markFaults.length === 0 ? {} : { markFaults }),
  };
}

/**
 * The lines of a table with a mark in a cell past its last column.
 *
 * Markdown drops such a cell, so `| secret |{.variant variant="talk"}` leaves
 * no token to find the mark in and only the source still has it.
 */
function surplusMarks(run: readonly Token[], at: number, table: LineTable): number[] {
  const [start, end] = run[at]?.map ?? [0, 0];
  const headEnd = run.findIndex((token, index) => index > at && token.type === "thead_close");
  const columns = run.slice(at, headEnd).filter((token) => token.type === "th_open").length;
  const lines: number[] = [];
  for (let line = start + 2; line < end; line += 1) {
    const cells = (table.lines[line] ?? "").replace(/^[\s>]*\|?/, "").split(/(?<!\\)\|/);
    if (cells.slice(columns).some((cell) => WRITTEN_MARK.test(cell))) lines.push(line + 1);
  }
  return lines;
}

/** The attribute values whose text is shown, where a mark can only be a mistake. */
const SHOWN_ATTRIBUTES = ["title", "caption", "label"];

/** HTML that puts something on the page without holding any text. */
const VISIBLE_TAG = /^<(?:img|video|audio|iframe|input|svg|embed|object|canvas|hr)\b/i;

const COMMENT = /<!--[\s\S]*?-->/g;

/** Whether text is blank but for `:::`, the fence of a div that did not become one. */
function isBlankText(text: string): boolean {
  return text.replace(/:{3,}/g, "").trim() === "";
}

/** Whether the token at `at` holds nothing a reader would see. */
function holdsNothing(run: readonly Token[], at: number): boolean {
  let depth = 0;
  for (let index = at; index < run.length; index += 1) {
    const token = run[index];
    if (token === undefined) break;
    depth += token.nesting;
    if (depth === 0) return true;
    if (token.nesting !== 0 || token.type.endsWith("break")) continue;
    if (token.type === "text" || token.type === "html_block") {
      if (!isBlankText(token.content.replace(COMMENT, ""))) return false;
    } else if (token.type === "html_inline") {
      if (VISIBLE_TAG.test(token.content)) return false;
    } else if (token.type === "inline") {
      const children = token.children ?? [];
      const wrapped = [{ nesting: 1, type: "" } as Token, ...children, { nesting: -1, type: "" } as Token];
      if (!holdsNothing(wrapped, 0)) return false;
    } else return false;
  }
  return true;
}

/** How many line breaks a piece of text holds. */
function breaksIn(text: string): number {
  return text.split("\n").length - 1;
}

/** A line that is a closing div fence, behind any quote or list marker. */
const BARE_FENCE = /^[\s>]*(?:(?:[-+*]|\d{1,9}[.)])[ \t]+)*:{3,}[ \t]*$/;

/**
 * The bare `:::` lines that close no div and are not shown as code or comment.
 *
 * With one of these about, a div above it may have ended at a `:::` that was
 * not its own.
 */
function looseFences(tokens: readonly Token[], table: LineTable, skipped: number): number[] {
  const settled = new Set<number>();
  for (const token of tokens) {
    const [start, end] = token.map ?? [0, 0];
    const close = (token.meta as { close?: number | null } | null)?.close;
    if (token.type === "div_open" && typeof close === "number") settled.add(close);
    // Code left open has swallowed whatever `:::` came after it.
    const shown =
      token.type === "code_block" ||
      (token.type === "fence" && /^[\s>]*(?:`{3,}|~{3,})\s*$/.test(table.lines[end - 1] ?? "")) ||
      (token.type === "html_block" &&
        !token.content
          .replace(COMMENT, "")
          .replace(/<(script|pre|style|textarea)\b[\s\S]*?<\/\1>/gi, "")
          .split("\n")
          .some((line) => BARE_FENCE.test(line)));
    if (shown) for (let line = start; line < end; line += 1) settled.add(line);
  }
  const loose: number[] = [];
  for (const [line, text] of table.lines.entries()) {
    if (line >= skipped && BARE_FENCE.test(text) && !settled.has(line)) loose.push(line + 1);
  }
  return loose;
}

/**
 * Every place a variant mark may not hold what its author meant it to.
 *
 * This is the other side of reading marks one kind of token at a time: it asks
 * of every token whether a mark is there and was not read, so a position nobody
 * thought of is found here instead of on a public page. A mark is loose when it
 * is still text, when no block or span took it, or when what took it holds
 * nothing, as a mark on a line of its own under a heading does.
 *
 * A marked div is only as good as the `:::` that ends it. One that is never
 * closed, or that sits in one never closed, may be the author's attempt to end
 * the passage above it. A `:::` left over after a mark may be the end that
 * mark's passage was meant to have.
 */
function markFaultsIn(
  tokens: readonly Token[],
  context: ParseContext,
  skipped: number,
): MarkFault[] {
  const faults = new Map<string, MarkFault>();
  const add = (line: number, kind: MarkFault["kind"]): void => {
    faults.set(`${String(line)} ${kind}`, { line, kind });
  };
  /** The lines of the unclosed divs around the token being read. */
  const around: (number | null)[] = [];
  let firstMark: number | null = null;

  const visit = (run: readonly Token[], above: number): void => {
    let line = above;
    let written = "";
    for (const [at, token] of run.entries()) {
      if (token.map !== null) line = token.map[0] + 1;
      const marked = isMarked(attributesOf(token));
      if (marked) firstMark ??= line;
      if (token.type === "div_open") {
        const info = token.info.trim();
        const read = info.startsWith("{");
        if (!read && WRITTEN_MARK.test(info)) add(line, "loose");
        const close = (token.meta as { close?: number | null } | null)?.close;
        around.push(typeof close === "number" ? null : line);
        if (marked || (read && isMarked(parseAttributes(info)))) {
          for (const open of around) if (open !== null) add(open, "open");
          firstMark ??= line;
          if (holdsNothing(run, at)) add(line, "loose");
        }
      }
      if (token.type === "div_close") around.pop();
      if (token.type === "table_open") {
        for (const lost of surplusMarks(run, at, context.table)) add(lost, "loose");
      }
      if (marked && (!context.read.has(token) || (token.nesting === 1 && holdsNothing(run, at)))) {
        add(line, "loose");
      }
      if (token.type === "fence" && WRITTEN_MARK.test(token.info)) add(line, "loose");
      if (SHOWN_ATTRIBUTES.some((name) => WRITTEN_MARK.test(token.attrGet(name) ?? ""))) {
        add(line, "loose");
      }
      if (token.type === "html_block") {
        const shown = token.content.replace(COMMENT, (note) => "\n".repeat(breaksIn(note)));
        const found = WRITTEN_MARK.exec(shown);
        if (found !== null) add(line + breaksIn(shown.slice(0, found.index)), "loose");
      }
      if (token.type === "citation" && WRITTEN_MARK.test(token.content)) add(line, "loose");
      visit(token.children ?? [], line);

      // A sentence is read as one text: emphasis inside a mark splits it.
      if (token.type === "text") written += token.content;
      else if (token.type.endsWith("break")) written += "\n";
      else if (token.children === null) written += "\n".repeat(breaksIn(token.content));

      const meta = token.meta as { id?: number; label?: string } | null;
      if (token.type !== "footnote_ref" || meta?.id === undefined || meta.label !== undefined) {
        continue;
      }
      const note = context.env.footnotes?.list?.[meta.id];
      const held = note?.tokens ?? [];
      visit(held, line);
      if (note?.owner !== undefined && isMarked(attributesOf(note.owner))) {
        const wrapped = [{ nesting: 1, type: "" } as Token, ...held, { nesting: -1, type: "" } as Token];
        if (!context.read.has(note.owner) || holdsNothing(wrapped, 0)) add(line, "loose");
      }
    }
    for (const found of written.matchAll(new RegExp(WRITTEN_MARK, "gi"))) {
      add(above + breaksIn(written.slice(0, found.index)), "loose");
    }
  };
  visit(tokens, 1);
  if (firstMark !== null) {
    for (const line of looseFences(tokens, context.table, skipped)) {
      if (line > firstMark) add(line, "close");
    }
  }
  return [...faults.values()].sort((a, b) => a.line - b.line);
}

/** How many lines a run of text holds. */
function countLines(text: string): number {
  return text === "" ? 0 : text.split("\n").length;
}
