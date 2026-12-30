/**
 * The one configured markdown-it instance, and the two rules that are Editor's
 * own.
 *
 * - **Fenced divs.** The canon writes nested divs with three colons at every
 *   level, as Pandoc does. `markdown-it-container` closes the outer div at the
 *   first bare `:::`, which turns the canon's own columns example into three
 *   sibling divs and swallows the paragraph after it, so the block rule here
 *   counts opening and closing fences instead.
 * - **Citations.** `[@smith2020, p. 4]` and `@smith2020` become citation
 *   tokens carrying their keys and their literal text. Nothing is resolved:
 *   the bibliography arrives with map #11, and until then a citation renders
 *   as what the author wrote, which is what a plain tool does with it too.
 *
 * Nothing here builds the tree; `parse.ts` does, out of the tokens this
 * produces.
 */

import MarkdownIt from "markdown-it";
import type { PluginSimple, StateBlock, StateInline, Token } from "markdown-it";
import attrs from "markdown-it-attrs";
import bracketedSpans from "markdown-it-bracketed-spans";
import footnote from "markdown-it-footnote";

import { pairName, WRITTEN_MARK } from "./tree";

/** `:` — the fence character of a Pandoc fenced div. */
const COLON = 0x3a;

/** A fenced-div marker on one line: how long, and what follows it. */
interface Fence {
  readonly length: number;
  readonly params: string;
}

/** Read a run of three or more colons at `start`, and what follows on the line. */
function fenceAt(src: string, start: number, max: number): Fence | null {
  let pos = start;
  while (pos < max && src.charCodeAt(pos) === COLON) pos += 1;
  const length = pos - start;
  if (length < 3) return null;
  return { length, params: src.slice(pos, max).trim() };
}

/** A code fence on one line: its character, how long, and what follows it. */
interface CodeFence {
  readonly marker: number;
  readonly length: number;
  readonly params: string;
}

/** ` and ~ — the two characters a fenced code block may be written with. */
const BACKTICK = 0x60;
const TILDE = 0x7e;

/** Read a run of three or more backticks or tildes at `start`. */
function codeFenceAt(src: string, start: number, max: number): CodeFence | null {
  const marker = src.charCodeAt(start);
  if (marker !== BACKTICK && marker !== TILDE) return null;
  let pos = start;
  while (pos < max && src.charCodeAt(pos) === marker) pos += 1;
  const length = pos - start;
  if (length < 3) return null;
  return { marker, length, params: src.slice(pos, max).trim() };
}

/** List markers at the start of a line, which may have a fence right after them. */
const BULLETS = /^(?:(?:[-+*]|\d{1,9}[.)])[ \t]+)*/;

/** The raw HTML that runs to an end of its own, over blank lines and fences. */
const RAW_HTML: readonly (readonly [RegExp, RegExp])[] = [
  [/^<!--/, /-->/],
  [/^<(?:script|pre|style|textarea)(?=[\s>]|$)/i, /<\/(?:script|pre|style|textarea)>/i],
  [/^<\?/, /\?>/],
  [/^<!\[CDATA\[/, /\]\]>/],
];

/**
 * The line that closes the div opened on `startLine`, or `endLine` for none.
 *
 * Colons inside a code fence, a comment or raw HTML are text, not fences. A
 * chapter that shows the reader how to write a fenced div — and the canon's own
 * chapter does — would otherwise close the div it is written inside, and
 * everything after it would land in the wrong place: out of a variant's div,
 * and so on every audience's page.
 *
 * A fence may stand right after a bullet, and then belongs to that list item
 * and ends with it, closed or not.
 */
function closingLine(state: StateBlock, startLine: number, endLine: number): number {
  const textOf = (line: number): string =>
    state.src.slice(
      (state.bMarks[line] ?? 0) + (state.tShift[line] ?? 0),
      state.eMarks[line] ?? 0,
    );
  // Never below nothing: a footnote's lines may sit left of the block they are in.
  const indentOf = (line: number): number =>
    Math.max(0, (state.sCount[line] ?? 0) - state.blkIndent);
  /** The indent the content of each open div needs, innermost last. */
  const open = [0];
  let code: (CodeFence & { readonly item: number }) | null = null;
  for (let line = startLine + 1; line < endLine; line += 1) {
    const whole = textOf(line);
    const indent = indentOf(line);
    if (code !== null && code.item > 0 && whole !== "" && indent < code.item) code = null;
    if (code !== null) {
      const end = codeFenceAt(whole, 0, whole.length);
      if (
        end !== null &&
        (code.item > 0 || indent < 4) &&
        end.marker === code.marker &&
        end.length >= code.length &&
        end.params.length === 0
      ) {
        code = null;
      }
      continue;
    }
    if (indent >= 4) continue;
    const bullets = BULLETS.exec(whole)?.[0].length ?? 0;
    const item = bullets === 0 ? 0 : indent + bullets;
    const text = whole.slice(bullets);

    const opened = codeFenceAt(text, 0, text.length);
    // Backticks after backticks make code in a sentence, and open no block.
    if (opened !== null && !(opened.marker === BACKTICK && opened.params.includes("`"))) {
      code = { ...opened, item };
      continue;
    }
    const raw = RAW_HTML.find(([start]) => start.test(text));
    if (raw !== undefined && !raw[1].test(text)) {
      let end = line + 1;
      while (end < endLine && !raw[1].test(textOf(end))) end += 1;
      if (end < endLine) line = end;
      continue;
    }
    const fence = fenceAt(text, 0, text.length);
    if (fence === null) continue;
    if (fence.params.length > 0) {
      open.push(item);
      continue;
    }
    if (item > 0) continue;
    // The blocks of a list item that this line is not in ended with the item.
    while (open.length > 1 && (open[open.length - 1] ?? 0) > indent) open.pop();
    open.pop();
    if (open.length === 0) return line;
  }
  return endLine;
}

/**
 * Pandoc's fenced divs, nested by counting fences.
 *
 * A line of three or more colons followed by anything opens a div; a line of
 * three or more colons alone closes the innermost open one. A div left open at
 * the end of the chapter runs to the end, which is what Pandoc does and what
 * lets a half-typed div still show the text inside it.
 */
const pandocDivs: PluginSimple = (md) => {
  const rule = (
    state: StateBlock,
    startLine: number,
    endLine: number,
    silent: boolean,
  ): boolean => {
    if ((state.sCount[startLine] ?? 0) - state.blkIndent >= 4) return false;
    const start = (state.bMarks[startLine] ?? 0) + (state.tShift[startLine] ?? 0);
    const max = state.eMarks[startLine] ?? 0;
    const opening = fenceAt(state.src, start, max);
    if (opening === null || opening.params.length === 0) return false;
    if (silent) return true;

    const closeLine = closingLine(state, startLine, endLine);
    const parentType = state.parentType;
    const lineMax = state.lineMax;
    state.parentType = "root";
    state.lineMax = closeLine;

    const open = state.push("div_open", "div", 1);
    open.markup = ":".repeat(opening.length);
    open.info = opening.params;
    open.meta = { close: closeLine < endLine ? closeLine : null };
    open.map = [startLine, Math.min(closeLine + 1, endLine)];
    md.block.tokenize(state, startLine + 1, closeLine);
    const close = state.push("div_close", "div", -1);
    close.markup = ":".repeat(opening.length);

    state.parentType = parentType;
    state.lineMax = lineMax;
    state.line = Math.min(closeLine + 1, endLine);
    return true;
  };
  md.block.ruler.before("fence", "pandoc_div", rule, {
    alt: ["paragraph", "reference", "blockquote", "list"],
  });
};

/** A citation key: Pandoc's shape, which must end on a letter or a digit. */
const CITATION_KEY = /@([A-Za-z\d_][\w:.#$%&+?<>~/-]*[A-Za-z\d_]|[A-Za-z\d_])/g;

/** The same key, anchored: "is there one exactly here?". */
const STICKY_CITATION_KEY = new RegExp(CITATION_KEY.source, "y");

/** Every key in a bracketed citation, in source order, with where it ended. */
interface CitationKeys {
  readonly keys: string[];
  /** The index just past the last key, in the text that was searched. */
  readonly end: number;
}

/**
 * Read the keys of a bracketed citation.
 *
 * The end is the match's own index, never a search for the key's text: a
 * citation may name the same key twice, or name a key whose text also appears
 * in the locator, and `lastIndexOf` would then cut the locator in the wrong
 * place. The match knows where it was.
 */
function citationKeys(text: string): CitationKeys {
  const keys: string[] = [];
  let end = 0;
  CITATION_KEY.lastIndex = 0;
  let match: RegExpExecArray | null = CITATION_KEY.exec(text);
  while (match !== null) {
    if (match[1] !== undefined) keys.push(match[1]);
    end = match.index + match[0].length;
    match = CITATION_KEY.exec(text);
  }
  return { keys, end };
}

/**
 * Pandoc's citations, recognised but not resolved.
 *
 * `[@key]`, `[@key, p. 4]`, `[see @key; @other]` and a bare `@key` in prose all
 * become one citation node carrying its keys, its locator, and the text the
 * author wrote. A bracket followed by `(`, `[` or `{` is left alone: that is a
 * link or a bracketed span, and both belong to rules that already exist.
 */
const citations: PluginSimple = (md) => {
  const rule = (state: StateInline, silent: boolean): boolean => {
    const code = state.src.charCodeAt(state.pos);
    if (code === 0x5b /* [ */) {
      const close = state.src.indexOf("]", state.pos + 1);
      if (close === -1 || close > state.posMax) return false;
      const inner = state.src.slice(state.pos + 1, close);
      // A backtick inside the brackets means a code span, and `[`@` is code`]`
      // is not a citation: what is inside a code span is text the author asked
      // to be shown exactly as written.
      if (inner.includes("[") || inner.startsWith("^") || inner.includes("`")) {
        return false;
      }
      const next = state.src.charCodeAt(close + 1);
      if (next === 0x28 || next === 0x5b || next === 0x7b) return false;
      const { keys, end } = citationKeys(inner);
      if (keys.length === 0) return false;
      if (!silent) {
        const token = state.push("citation", "", 0);
        token.content = state.src.slice(state.pos, close + 1);
        const after = inner.slice(end);
        token.meta = { keys, locator: after.replace(/^\s*,\s*/, "").trim() };
      }
      state.pos = close + 1;
      return true;
    }
    if (code !== 0x40 /* @ */) return false;
    const before = state.pos > 0 ? state.src.charCodeAt(state.pos - 1) : 0x20;
    if (/[\w@]/.test(String.fromCharCode(before))) return false;
    // Sticky, not global: the rule asks whether a key starts *here*, and a
    // global search would run to the end of the paragraph on every `@` that
    // is not one — an email address in a long paragraph, say.
    STICKY_CITATION_KEY.lastIndex = state.pos;
    const match = STICKY_CITATION_KEY.exec(state.src);
    if (match === null) return false;
    if (!silent) {
      const token = state.push("citation", "", 0);
      token.content = match[0];
      token.meta = { keys: [match[1] ?? ""], locator: "" };
    }
    state.pos += match[0].length;
    return true;
  };
  md.inline.ruler.before("link", "citation", rule);
};

// `@types/markdown-it-attrs` and `@types/markdown-it-footnote` are written
// against markdown-it's CommonJS typings, while this module imports its ES
// module ones. The two describe the same object; the cast says so once, here,
// rather than at every call.
const attrsPlugin = attrs as unknown as PluginSimple;
const footnotePlugin = footnote as unknown as PluginSimple;

/** The core rule the attribute plugin installs, held so nested runs get it too. */
type AttributeRule = (state: { tokens: Token[] }) => void;

function attributeRule(): AttributeRule {
  let held: AttributeRule | null = null;
  const ruler = {
    before: (_before: string, _name: string, rule: AttributeRule): void => {
      held = rule;
    },
  };
  attrsPlugin({ core: { ruler } } as unknown as MarkdownIt);
  if (held === null) throw new Error("the attribute plugin installed no rule");
  return held;
}

/**
 * Attributes inside a picture's caption and an inline note.
 *
 * The plugin reads the runs the block parser made and no others, so a mark in
 * either of these stayed on the page as text and marked nothing: what it held
 * went to every audience (`iss-2612302126240882`). An attribute block that
 * closes the run belongs to the picture or the note itself, as one that closes
 * a paragraph belongs to the paragraph.
 */
const nestedAttributes: PluginSimple = (md) => {
  const apply = attributeRule();
  type Make = new (type: string, tag: string, nesting: -1 | 0 | 1) => Token;
  const read = (Token: Make, owner: Token, children: Token[]): Token[] => {
    // Only where a mark is written. Braces are ordinary words in a caption or
    // a note, and were kept as such before this rule existed.
    if (!children.some((child) => child.type === "text" && WRITTEN_MARK.test(child.content))) {
      descend(Token, children);
      return children;
    }
    const inline = new Token("inline", "", 0);
    inline.children = children;
    inline.content = children.map((child) => child.content).join("");
    const open = new Token("paragraph_open", "p", 1);
    apply({ tokens: [open, inline, new Token("paragraph_close", "p", -1)] });
    for (const [name, value] of open.attrs ?? []) {
      if (name === "class") owner.attrJoin(name, value);
      // Beside any mark the owner has, never joined to it: joining two marks
      // would add their audiences up, where both have to hold.
      else if (pairName(name) === "variant") owner.attrPush(["variant", value]);
    }
    descend(Token, inline.children);
    return inline.children;
  };
  const descend = (Token: Make, tokens: readonly Token[]): void => {
    for (const token of tokens) {
      if (token.type !== "image" || token.children === null) continue;
      token.children = read(Token, token, token.children);
    }
  };
  md.core.ruler.after("curly_attributes", "nested_attributes", (state) => {
    for (const token of state.tokens) descend(state.Token, token.children ?? []);
    const env = state.env as { footnotes?: { list?: { tokens?: Token[]; owner?: Token }[] } };
    for (const note of env.footnotes?.list ?? []) {
      if (note.tokens === undefined) continue;
      note.owner = new state.Token("footnote_inline", "", 0);
      note.tokens = read(state.Token, note.owner, note.tokens);
    }
  });
};

/**
 * Inline notes, each with a number of its own.
 *
 * The plugin numbers a note only after it has read what the note holds, so a
 * note inside a note took the same number and the outer one then held itself
 * (`iss-2612302136385809`). The number is taken first here.
 */
const numberedNotes: PluginSimple = (md) => {
  md.inline.ruler.at("footnote_inline", (state, silent) => {
    const start = state.pos;
    if (state.src.slice(start, start + 2) !== "^[") return false;
    const end = md.helpers.parseLinkLabel(state, start + 1);
    if (end < 0) return false;
    if (!silent) {
      const env = state.env as { footnotes?: { list?: { content: string; tokens: Token[] }[] } };
      const list = ((env.footnotes ??= {}).list ??= []);
      const note = { content: state.src.slice(start + 2, end), tokens: [] as Token[] };
      const id = list.push(note) - 1;
      md.inline.parse(note.content, md, state.env, note.tokens);
      state.push("footnote_ref", "", 0).meta = { id };
    }
    state.pos = end + 1;
    return true;
  });
};

/**
 * The one configured instance. Stateless between parses; the env is not.
 */
export const markdown = new MarkdownIt({ html: true, typographer: false, linkify: false })
  .use(bracketedSpans)
  .use(attrsPlugin)
  .use(nestedAttributes)
  .use(footnotePlugin)
  .use(numberedNotes)
  .use(pandocDivs)
  .use(citations);

// The tail rule moves footnote definitions to the end of the token stream and
// drops the ones nothing references. Both would cost a definition its place in
// the file, and a span that does not name where the text is is not a span.
markdown.core.ruler.disable("footnote_tail");
