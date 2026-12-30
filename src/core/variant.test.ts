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
