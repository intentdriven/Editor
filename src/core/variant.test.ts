/**
 * One text, several audiences: what a variant's reader gets, and what they
 * must not be able to tell is missing.
 */

import { describe, expect, it } from "vitest";

import { articleOf } from "../preview";
import { assetPlan, renderVariant, type DocumentSource } from "../publish/build";
import { outlineOf } from "./outline";
import { parseChapter } from "./parse";
import { DEFAULT_VARIANT, chapterInVariant, variantOrDefault } from "./variant";

const BIB = [
  "@book{alpha, author = {Alice Archer}, title = {First}, year = {2001}}",
  "@book{beta, author = {Bob Baker}, title = {Second}, year = {2002}}",
  "@book{gamma, author = {Carol Carter}, title = {Third}, year = {2003}}",
].join("\n");

function documentOf(text: string): DocumentSource {
  return { chapters: [{ path: "01.md", chapter: parseChapter(text) }] };
}

function published(text: string, variant: string): { article: string; deck: string } {
  return renderVariant(documentOf(text), variant, { title: "T", host: "site", bibliography: BIB });
}

/** The generated reference list, as `number title`. */
function references(html: string): string[] {
  const list = /<ol class="reference-list">(.*?)<\/ol>/s.exec(html)?.[1] ?? "";
  return [...list.matchAll(/<li id="ref-(\d+)">([^<]*)/g)].map(
    ([, number, text]) => `${number ?? ""} ${/First|Second|Third/.exec(text ?? "")?.[0] ?? "?"}`,
  );
}

describe("a contents list", () => {
  const text = [
    "# Chapter",
    "",
    "## Shared",
    "",
    "Words.",
    "",
    '::: {.variant variant="talk"}',
    "## Only in the talk",
    "",
    "Words.",
    ":::",
    "",
  ].join("\n");

  it("lists no Section of another variant (iss-2609151509281407)", () => {
    const { article } = published(text, "full");
    expect(article).toContain("Shared");
    expect(article).not.toContain("Only in the talk");
    expect(published(text, "talk").article).toContain(">Only in the talk</a>");
  });

  it("links only to headings that are on the page", () => {
    const { article } = published(text, "full");
    const links = [...article.matchAll(/href="#(c1-[^"]+)"/g)].map(([, id]) => id ?? "");
    expect(links.length).toBeGreaterThan(0);
    for (const id of links) expect(article).toContain(`id="${id}"`);
  });
});

describe("a reference list", () => {
  it("leaves out a work cited only in another variant, and no gap (iss-2609151509287105)", () => {
    const text = [
      "# Chapter",
      "",
      '::: {.variant variant="talk"}',
      "For the room [@alpha].",
      ":::",
      "",
      "For everyone [@beta], and [@gamma].",
      "",
    ].join("\n");
    expect(references(published(text, "full").article)).toEqual(["1 Second", "2 Third"]);
    expect(references(published(text, "talk").article)).toEqual([
      "1 First",
      "2 Second",
      "3 Third",
    ]);
  });

  it("leaves out what a removed span cites (iss-2609151509281307)", () => {
    const text = '# Chapter\n\nKept [@beta] and [cut *deep* [@alpha]]{.variant variant="talk"}.\n';
    const { article, deck } = published(text, "full");
    expect(references(article)).toEqual(["1 Second"]);
    expect(article).not.toContain("First");
    expect(deck).not.toContain("First");
  });

  it("leaves out what the note of a removed passage cites", () => {
    const text = [
      'Kept [@beta] [and a note[^n]]{.variant variant="talk"}.',
      "",
      "[^n]: The secret note cites [@alpha].",
      "",
    ].join("\n");
    const { article } = published(text, "full");
    expect(article).not.toContain("secret note");
    expect(references(article)).toEqual(["1 Second"]);
    expect(published(text, "talk").article).toContain("secret note");
  });
});

describe("a removed span", () => {
  it("takes its footnotes with it, on the page and the slides (iss-2609151509281307)", () => {
    const text = '# Chapter\n\nKept [gone ^[an inline secret]]{.variant variant="talk"} words.\n';
    const { article, deck } = published(text, "full");
    expect(article).toContain("Kept");
    expect(article).not.toContain("secret");
    expect(deck).not.toContain("secret");
    expect(published(text, "talk").article).toContain("secret");
  });

  it("goes from a heading, a table cell and a list item alike", () => {
    const text = [
      '# Title [for the room]{.variant variant="talk"}',
      "",
      '| A [cella]{.variant variant="talk"} | B |',
      "| --- | --- |",
      '| c | d [cellb]{.variant variant="talk"} |',
      "",
      '- item [itema]{.variant variant="talk"}',
      "",
    ].join("\n");
    expect(outlineOf(chapterInVariant(parseChapter(text), "full")).title).toBe("Title");
    const { article } = published(text, "full");
    const talk = published(text, "talk").article;
    for (const marked of ["for the room", "cella", "cellb", "itema"]) {
      expect(article).not.toContain(marked);
      expect(talk).toContain(marked);
    }
  });

  it("copies no picture it holds", () => {
    const text = 'Kept ![](a.png) [gone ![](b.png)]{.variant variant="talk"}.\n';
    expect(assetPlan(documentOf(text), "full").copies.map((copy) => copy.from)).toEqual(["a.png"]);
  });
});

describe("the preview and a publish", () => {
  const text = [
    "# Chapter",
    "",
    "Everyone reads this.",
    "",
    '::: {.variant variant="talk"}',
    "Marked, in a document that declares no variants.",
    ":::",
    "",
  ].join("\n");

  it("agree on a marked block where no variant is declared (iss-2609151509280846)", async () => {
    const preview = await articleOf({
      title: "T",
      variant: "",
      chapters: [{ path: "01.md", text }],
    });
    expect(preview).toContain("Everyone reads this.");
    expect(preview).not.toContain("Marked,");
    expect(published(text, DEFAULT_VARIANT).article).not.toContain("Marked,");
  });

  it("agree on the reference list of a named variant", async () => {
    const cited = `${text}\nCited [@beta].\n\n[Cut [@alpha]]{.variant variant="talk"}\n`;
    const preview = await articleOf({
      title: "T",
      variant: "full",
      bibliography: BIB,
      chapters: [{ path: "01.md", text: cited }],
    });
    expect(references(preview)).toEqual(["1 Second"]);
    expect(references(published(cited, "full").article)).toEqual(["1 Second"]);
  });

  it("read an undeclared variant as the default one", () => {
    expect(variantOrDefault("")).toBe(DEFAULT_VARIANT);
    expect(variantOrDefault("talk")).toBe("talk");
  });
});

describe("chapterInVariant", () => {
  it("hands back the same chapter where nothing is removed, and where no variant is named", () => {
    const plain = parseChapter("# A\n\nWords[^n] and *more*.\n\n[^n]: Note.\n");
    expect(chapterInVariant(plain, "full")).toBe(plain);
    const marked = parseChapter('[x]{.variant variant="talk"}\n');
    expect(chapterInVariant(marked, null)).toBe(marked);
    expect(chapterInVariant(marked, "talk")).toBe(marked);
  });

  it("keeps a note that a kept passage still refers to", () => {
    const text = 'Kept[^n] [cut[^n]]{.variant variant="talk"}.\n\n[^n]: Shared note.\n';
    const chapter = chapterInVariant(parseChapter(text), "full");
    expect(Object.keys(chapter.footnotes)).toEqual(["n"]);
  });
});

describe("a mark on anything a chapter can hold (iss-2612302126240882)", () => {
  const talk = '{.variant variant="talk"}';
  const table = "| Head |\n|---|\n| Cell |";
  const shapes: Record<string, string> = {
    "a heading": `## SECRET ${talk}`,
    "the second line of a title": `# Chapter\n# SECRET ${talk}`,
    "a paragraph": `SECRET words. ${talk}`,
    "a paragraph marked on its next line": `SECRET words.\n${talk}`,
    "a picture": `![Seen](SECRET.png)${talk}`,
    "a picture in a sentence": `Look ![Seen](SECRET.png)${talk} here.`,
    "bold text": `Some **SECRET**${talk} words.`,
    "code in a sentence": `Some \`SECRET\`${talk} words.`,
    "a link": `Some [words](https://example.com/SECRET)${talk} here.`,
    "a code block": `\`\`\`js ${talk}\nSECRET\n\`\`\``,
    "a list item": `- Shown\n- SECRET ${talk}`,
    "a whole list": `- SECRET\n- SECRET\n${talk}`,
    "a paragraph in a quote": `> SECRET ${talk}`,
    "a table cell": `| Head | SECRET ${talk} |\n|---|---|\n| Cell | SECRET ${talk} |`,
    "a whole table": `| SECRET |\n|---|\n| SECRET |\n\n${talk}`,
    "a table by its caption": `| SECRET |\n|---|\n| SECRET |\n\n: SECRET ${talk}`,
    "a span in a table's caption": `${table}\n\n: Shown [SECRET]${talk}`,
    "a span in a picture's caption": `![Shown [SECRET]${talk}](a.png)`,
    "a span in the caption of a picture in a sentence": `Look ![Shown [SECRET]${talk}](a.png) here.`,
    "a picture by the end of its caption": `![SECRET ${talk}](a.png)`,
    "a span in an inline note": `Words^[Shown [SECRET]${talk}] here.`,
    "an inline note by its end": `Words^[SECRET ${talk}] here.`,
    "a picture's caption in an inline note": `Words^[See ![Shown [SECRET]${talk}](a.png)] here.`,
    "an inline note in a table's caption": `${table}\n\n: Shown^[A [SECRET]${talk} note]`,
    "a footnote's paragraph": `Words[^n] here.\n\n[^n]: SECRET ${talk}`,
    "a picture marked after a space": `![Seen](SECRET.png) ${talk}`,
    "a picture marked on its next line": `![Seen](SECRET.png)\n${talk}`,
    "a picture in a quote marked after a space": `> ![Seen](SECRET.png) ${talk}`,
    "a div marked after its class word": `::: callout ${talk}\nSECRET\n:::`,
    "a div marked after its attributes": `::: {.callout} ${talk}\nSECRET\n:::`,
    "a div marked on its last line": `::: callout\nSECRET\n${talk}\n:::`,
    "speaker notes marked after their class word": `::: notes ${talk}\nSECRET\n:::`,
    "a footnote marked on its next line": `Words[^n] here.\n\n[^n]: SECRET\n${talk}`,
    "a mark without its class": `SECRET words. {variant="talk"}`,
    "a mark with its class misspelt": `SECRET words. {.Variant variant="talk"}`,
    "a mark with a second class run on": `SECRET words. {.variant.x variant="talk"}`,
    "a note inside a note": `Words^[one ^[Shown [SECRET]${talk}] three] here.`,
    "a div in a video block": `::: {.video}\n- remote: https://example.com/shown.mp4\n\n::: {.variant variant="talk"}\n- local: SECRET.png\n:::\n:::`,
    "a source in a video block": `::: {.video}\n- remote: https://example.com/shown.mp4\n- local: SECRET.png ${talk}\n:::`,
    "a span in a video block": `::: {.video}\n- remote: https://example.com/shown.mp4\n- local: [SECRET.png]${talk}\n:::`,
  };

  for (const [name, shape] of Object.entries(shapes)) {
    it(`leaves out ${name}, and shows it to its own audience`, () => {
      const text = shape.startsWith("# ") ? `${shape}\n\nShown.\n` : `# Chapter\n\nShown.\n\n${shape}\n`;
      const other = published(text, "full");
      const plan = JSON.stringify(assetPlan(documentOf(text), "full"));
      for (const page of [other.article, other.deck, plan]) expect(page).not.toContain("SECRET");
      expect(other.article).toContain("Shown.");
      expect(other.article + other.deck).not.toContain(".variant");

      const own = published(text, "talk");
      expect(own.article + own.deck).toContain("SECRET");
      expect(own.article + own.deck).not.toContain(".variant");
    });
  }

  it("counts a caption's mark and its picture's together, never either", () => {
    const text = `# T\n\nWords.\n\n![SECRET ${talk}](a.png){.variant variant="full"}\n`;
    expect(published(text, "full").article).not.toContain("SECRET");
    expect(published(text, "talk").article).not.toContain("SECRET");
    const both = `# T\n\n![Shown ${talk}](a.png) {.variant variant="talk full"}\n`;
    expect(published(both, "talk").article).toContain("Shown");
    expect(published(both, "full").article).not.toContain("Shown");
  });

  it("never joins two title lines, or a table and a caption, marked for different audiences", () => {
    const paper = '{.variant variant="paper"}';
    const title = `# TALK ${talk}\n# PAPER ${paper}\n\nWords.\n`;
    expect(published(title, "paper").article).not.toContain("TALK");
    expect(published(title, "talk").article).not.toContain("PAPER");
    const caption = `# T\n\n| PAPER |\n|---|\n| x |\n\n${paper}\n\n: TALK ${talk}\n`;
    expect(published(caption, "talk").article).not.toContain("PAPER");
    expect(published(caption, "paper").article).not.toContain("TALK");
  });

  it("keeps the other sources of a video block as they were written", () => {
    const text = `# T\n\n::: {.video}\n- remote: https://example.com/a_b_c.mp4\n- local: SECRET.mp4 ${talk}\n:::\n`;
    expect(published(text, "full").article).toContain("https://example.com/a_b_c.mp4");
  });
});

describe("a mark attached to nothing (iss-2612302136389417)", () => {
  const talk = '{.variant variant="talk"}';
  const holders: Record<string, (words: string) => string> = {
    "a paragraph": (words) => words,
    "a heading": (words) => `## ${words}`,
    "a quote": (words) => `> ${words}`,
    "a list": (words) => `- ${words}`,
    "a nested list": (words) => `- Shown\n  - ${words}`,
    "a table": (words) => `| Head |\n|---|\n| ${words} |`,
    "a table's caption": (words) => `| Head |\n|---|\n| Cell |\n\n: ${words}`,
    "a code block": (words) => `\`\`\`js\n${words}\n\`\`\``,
    "a picture's caption": (words) => `![${words}](a.png)`,
    "an inline note": (words) => `Words^[${words}]`,
    "a footnote": (words) => `Words[^n].\n\n[^n]: ${words}`,
    "a div": (words) => `::: callout\n${words}\n:::`,
    "speaker notes": (words) => `::: notes\n${words}\n:::`,
    "a block of HTML": (words) => `<div>${words}</div>`,
    "HTML in a sentence": (words) => `Words <b>${words}</b>`,
    "a link": (words) => `Words [${words}](https://example.com)`,
    "bold text": (words) => `Words **${words}**`,
    "a title": (words) => `![Seen](a.png "${words}")`,
  };
  const places: Record<string, (held: string) => string> = {
    "right after it": (held) => `${held}${talk}`,
    "after a space": (held) => `${held} ${talk}`,
    "on the next line": (held) => `${held}\n${talk}`,
    "after an empty line": (held) => `${held}\n\n${talk}`,
  };

  for (const [holder, write] of Object.entries(holders)) {
    for (const [place, mark] of Object.entries(places)) {
      it(`is either honoured or refused: ${holder}, marked ${place}`, () => {
        for (const text of [mark(write("SECRET")), write(mark("SECRET"))]) {
          const whole = `# Chapter\n\nShown.\n\n${text}\n\nShown too.\n`;
          const { article, deck } = published(whole, "full");
          // A mark written inside a code block is code, and stays in sight.
          const shown = holder === "a code block" && article.includes(".variant");
          const leaked = `${article}${deck}`.includes("SECRET") && !shown;
          const faults = parseChapter(whole).markFaults ?? [];
          expect(leaked && faults.length === 0, text).toBe(false);
        }
      });
    }
  }

  it("is not a mark on a sign, which a reader sees", () => {
    for (const held of [`| A |\n|---|\n| - ${talk} |`, `Rated [*****]${talk}`, `## ! ${talk}`]) {
      expect(parseChapter(`# T\n\n${held}\n`).markFaults, held).toBeUndefined();
    }
  });

  it("is looked for in no time behind a long run of colons", () => {
    const text = `# ${":".repeat(5000)} Act two ${talk}\n`;
    const started = performance.now();
    expect(parseChapter(text).markFaults).toBeUndefined();
    expect(performance.now() - started).toBeLessThan(1000);
  });

  it("names the line, front matter included", () => {
    const text = `---\ntitle: T\n---\n# Chapter\n\n## SECRET\n${talk}\n\nWords.\n`;
    expect(parseChapter(text).markFaults).toEqual([{ line: 7, kind: "loose" }]);
  });

  it("names the mark's own line in a long paragraph and in HTML", () => {
    const lines = (text: string): number[] =>
      (parseChapter(text).markFaults ?? []).map((fault) => fault.line);
    expect(lines(`# T\n\nOne\ntwo [x]${talk}\nthree\nfour ${talk} five\n`)).toEqual([6]);
    expect(lines(`# T\n\n<div>\none\n${talk}\n</div>\n`)).toEqual([5]);
  });

  const empty: Record<string, string> = {
    "an empty div": `::: ${talk}\n:::\n\nSECRET`,
    "an empty list item": `- ${talk}\n- SECRET`,
    "an empty span": `[]${talk}SECRET`,
    "a table cell that holds only a fence": `| A | B |\n|---|---|\n| ::: ${talk}\nSECRET\n::: | x |`,
    "an empty tag": `## SECRET\n<span></span>${talk}`,
    "a citation": `Words [@SECRET, p. 4 ${talk}]`,
    "emphasis inside the braces": `SECRET {title="*x*" .variant variant="talk"}`,
    "a line break inside the braces": `SECRET {\n.variant variant="talk"} words`,
  };
  for (const [name, shape] of Object.entries(empty)) {
    it(`is refused in ${name}`, () => {
      const text = `# Chapter\n\n${shape}\n`;
      expect(parseChapter(text).markFaults?.map((fault) => fault.kind)).toContain("loose");
    });
  }

  it("is not a mark shown as code, a comment, or braces that name no variant", () => {
    const text = [
      "# Chapter",
      "",
      `Write \`${talk}\` at the end.`,
      "",
      "```markdown",
      `## Notes ${talk}`,
      "```",
      "",
      `<!-- ${talk} -->`,
      "",
      "A set {a, b} of ${variants}.",
      "",
    ].join("\n");
    expect(parseChapter(text).markFaults).toBeUndefined();
  });
});

describe("where a marked block ends (iss-2612302150410848)", () => {
  const talk = '{.variant variant="talk"}';
  const inside: Record<string, string> = {
    "a comment": "<!--\n:::\n-->",
    "raw HTML": "<pre>\n:::\n</pre>",
    "code": "```\n:::\n```",
    "code after a bullet": "- ```\n  :::\n  ```",
    "code after a number": "1. ~~~\n   :::\n   ~~~",
    "a block after a bullet": "- ::: {.callout}\n  Words.\n  :::",
    "code in a sentence": "```:::``` words",
  };
  for (const [name, held] of Object.entries(inside)) {
    it(`is not at a \`:::\` in ${name}`, () => {
      const text = `# T\n\nShown.\n\n::: ${talk}\nFor the room.\n\n${held}\n\nSECRET\n:::\n\nAfter.\n`;
      expect(parseChapter(text).markFaults).toBeUndefined();
      const { article, deck } = published(text, "full");
      expect(article + deck).not.toContain("SECRET");
      expect(article).toContain("After.");
      expect(published(text, "talk").article).toContain("SECRET");
    });
  }

  it("is looked for once in a footnote's list, where lines sit left of their block", () => {
    const text = `# T\n\nWords[^n].\n\n[^n]: - ::: ${talk}\n      SECRET\n      :::\n`;
    expect(published(text, "full").article).not.toContain("SECRET");
    expect(parseChapter(text).markFaults).toEqual([{ line: 5, kind: "loose" }]);
  });

  it("is refused where a `:::` is left over after it", () => {
    const text = `# T\n\n::: ${talk}\nFor the room.\n:::\n\nSECRET\n:::\n`;
    expect(parseChapter(text).markFaults).toEqual([{ line: 8, kind: "close" }]);
  });

  it("is refused inside a block that is never closed, and the open block is named", () => {
    const text = `# T\n\n::: callout\nSECRET\n:::${talk}\n\nAfter.\n:::\n`;
    expect(parseChapter(text).markFaults).toEqual([{ line: 3, kind: "open" }]);
  });

  it("is refused where the marked passage is only a fence behind a heading", () => {
    const text = `# T\n\n## ::: ${talk}\nSECRET\n:::\n`;
    expect(parseChapter(text).markFaults).toEqual([
      { line: 3, kind: "loose" },
      { line: 5, kind: "close" },
    ]);
  });

  it("is fine beside an open block that holds no mark", () => {
    const text = `# T\n\n::: ${talk}\nSECRET\n:::\n\n::: notes\nWords.\n`;
    expect(parseChapter(text).markFaults).toBeUndefined();
    expect(published(text, "full").article).not.toContain("SECRET");
  });

  it("is refused where the marked block itself is never closed", () => {
    const text = `# T\n\nShown.\n\n::: ${talk}\nSECRET\n`;
    expect(parseChapter(text).markFaults).toEqual([{ line: 5, kind: "open" }]);
    expect(published(text, "full").article).not.toContain("SECRET");
  });
});

describe("a mark, to its own audience", () => {
  const talk = '{.variant variant="talk"}';
  const blocks: Record<string, string> = {
    "speaker notes": "::: notes MARK\nWords here.\n:::",
    "speaker notes marked in one block": "::: {.notes MARK}\nWords here.\n:::",
    "a callout": "::: callout MARK\nWords here.\n:::",
    "a video": "::: video MARK\n- remote: https://example.com/a.mp4\n:::",
    "an easter egg": 'A [lamp]{.egg egg="lamp"}.\n\n::: {#lamp .egg label="L"} MARK\nWords here.\n:::',
    "columns": "::: columns MARK\n::: column\nOne.\n:::\n::: column\nTwo.\n:::\n:::",
    "a margin span": "Words [aside]{.margin MARK} here.",
    "a title of two lines": "# One\n# two MARK",
    "a heading": "## Section MARK",
    "a divider": "## Interlude {.divider MARK}",
    "a picture": "![Seen](a.png) MARK",
    "a table": "| A |\n|---|\n| b |\n\n: Words MARK",
    "code": "```js MARK\nlet a;\n```",
    "a footnote": "Words[^n].\n\n[^n]: Note MARK",
  };
  for (const [name, block] of Object.entries(blocks)) {
    it(`changes nothing about ${name}`, () => {
      const mark = /\{[^{}]*MARK\}/.test(block) ? talk.slice(1, -1) : talk;
      const text = (held: string): string => `# Chapter\n\nShown.\n\n${block.replace("MARK", held)}\n`;
      // The class itself stays on the element, where no style reads it.
      const pages = (held: string): string =>
        Object.values(published(text(held), "talk"))
          .join("\n")
          .replace(/ class="variant"/g, "")
          .replace(/(class="[^"]*) variant\b/g, "$1");
      expect(pages(mark)).toBe(pages(""));
      expect(parseChapter(text(mark)).markFaults).toBeUndefined();
    });
  }

  it("hides both lines of a title marked at the end of the second", () => {
    const text = `# SECRET launch\n# of the lamp ${talk}\n\nShown.\n`;
    const { article, deck } = published(text, "full");
    expect(article + deck).not.toMatch(/SECRET|of the lamp/);
  });

  it("is read in capitals, and in a note with an odd label", () => {
    for (const mark of ['{.Variant Variant="talk"}', '{Variant="talk"}', "{.Variant}", '{.variants variants="talk"}']) {
      expect(published(`# T\n\nShown.\n\nSECRET ${mark}\n`, "full").article).not.toContain("SECRET");
    }
    const odd = `# T\n\nx[^__proto__]\n\n[^__proto__]: SECRET ${talk}\n`;
    expect(published(odd, "full").article).not.toContain("SECRET");
    expect(published(odd, "talk").article).toContain("SECRET");
  });
});

describe("words in braces that are no mark", () => {
  it("stay in a caption, an inline note and a video's address", () => {
    const text = [
      "# Chapter",
      "",
      "![The set {a, b}](x.png)",
      "",
      "Words^[The set {c, d}] here.",
      "",
      "::: {.video}",
      "- remote: https://example.com/a/{id}",
      ":::",
      "",
    ].join("\n");
    const { article } = published(text, "full");
    expect(article).toContain("The set {a, b}");
    expect(article).toContain("The set {c, d}");
    expect(article).toMatch(/https:\/\/example\.com\/a\/(?:\{id\}|%7Bid%7D)/);
  });

  it("change no picture's address", () => {
    const text = "# T\n\n![Cap {src=o.png}](x.png)\n";
    expect(assetPlan(documentOf(text), "full").copies.map((copy) => copy.from)).toEqual(["x.png"]);
  });
});

describe("a note inside a note (iss-2612302136385809)", () => {
  it("is read, and both are on the page", () => {
    const { article } = published("# T\n\nWords^[one ^[two] three] here.\n", "full");
    expect(article).toContain("one");
    expect(article).toContain("two");
    expect(article).toContain("three");
  });
});

describe("what is left around a removed passage (iss-2612302126241991)", () => {
  const talk = '{.variant variant="talk"}';

  it("keeps a picture whose whole caption is for another audience", () => {
    const text = `# T\n\n![[SECRET]${talk}](cat.png)\n`;
    expect(published(text, "full").article).toMatch(/<img [^>]*cat\.png/);
    expect(published(text, "full").article).not.toContain("SECRET");
    expect(assetPlan(documentOf(text), "full").copies.map((copy) => copy.from)).toEqual(["cat.png"]);
  });

  const table = "| Head |\n|---|\n| Cell |";
  const note = "[^n]: ![Seen](SECRET.png) [@beta]";
  const egg = '::: {#lantern .egg label="L"}\n![Lamp](SECRET.png) [@beta]\n:::';
  const marker = '[here]{.egg egg="lantern"}';
  const used: Record<string, string> = {
    "a note used in a marked span of a caption": `${table}\n\n: Shown [x[^n]]${talk}\n\n${note}`,
    "a note used in a marked caption": `${table}\n\n: Words[^n] ${talk}\n\n${note}`,
    "a note used in a marked table's caption": `::: ${talk}\n${table}\n\n: Words[^n]\n:::\n\n${note}`,
    "an egg in a list item": `[${marker}]${talk} end.\n\n- Shown\n\n  ${egg.replaceAll("\n", "\n  ")}`,
    "an egg used in a removed note": `[x[^n]]${talk} end.\n\n[^n]: A lamp ${marker}\n\n${egg}`,
    "an egg used in a removed egg": `[[a]{.egg egg="outer"}]${talk} end.\n\n::: {#outer .egg label="O"}\nA lamp ${marker}\n:::\n\n${egg}`,
  };
  for (const [name, shape] of Object.entries(used)) {
    it(`leaves no picture or source of ${name}`, () => {
      const text = `# Chapter\n\nShown.\n\n${shape}\n`;
      expect(JSON.stringify(assetPlan(documentOf(text), "full"))).not.toContain("SECRET");
      expect(references(published(text, "full").article)).toEqual([]);
      expect(JSON.stringify(assetPlan(documentOf(text), "talk"))).toContain("SECRET");
    });
  }

  it("leaves no number where a note was", () => {
    const plain = published("# T\n\nWords here.\n", "full").article;
    const emptied = [
      `# T\n\nWords^[[SECRET]${talk}] here.\n`,
      `# T\n\nWords[^n] here.\n\n[^n]: SECRET ${talk}\n`,
    ];
    for (const text of emptied) expect(published(text, "full").article).toBe(plain);
  });

  it("lists no Part whose chapters are all for another audience", () => {
    const source: DocumentSource = {
      chapters: [
        { path: "01-shown/01.md", chapter: parseChapter("# One\n\nWords.\n") },
        {
          path: "02-secret/01.md",
          chapter: parseChapter('::: {.variant variant="talk"}\n# Two\n\nWords.\n:::\n'),
        },
      ],
    };
    const options = { title: "T", host: "site", bibliography: BIB } as const;
    expect(renderVariant(source, "full", options).article).not.toMatch(/secret/i);
    expect(renderVariant(source, "talk", options).article).toMatch(/class="part">secret/i);
  });

  it("leaves no empty heading and no empty contents link", () => {
    const text = '# Chapter\n\nWords.\n\n## [Only in the talk]{.variant variant="talk"}\n\nMore.\n';
    const { article } = published(text, "full");
    expect(article).not.toMatch(/<h2[^>]*>\s*<\/h2>/);
    expect(article).not.toMatch(/<a [^>]*>\s*<\/a>/);
    expect(article).toContain("More.");
  });

  it("takes an easter egg with its marker, picture and source included", () => {
    const text = [
      "# Chapter",
      "",
      'Words [a lamp [here]{.egg egg="lantern"}]{.variant variant="talk"} end.',
      "",
      '::: {#lantern .egg label="L"}',
      "![Lamp](SECRET.png) [@beta]",
      ":::",
      "",
    ].join("\n");
    expect(JSON.stringify(assetPlan(documentOf(text), "full"))).not.toContain("SECRET");
    expect(references(published(text, "full").article)).toEqual([]);
    expect(JSON.stringify(assetPlan(documentOf(text), "talk"))).toContain("SECRET");
  });
});
