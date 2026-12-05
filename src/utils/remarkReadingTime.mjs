import { toString } from "mdast-util-to-string";

/**
 * Remark plugin that computes estimated reading time for mixed Chinese/English
 * content (400 CJK chars/min, 200 Latin words/min) and injects `minutesRead`
 * into Astro frontmatter.
 */
export function remarkReadingTime() {
  return function (tree, { data }) {
    const textOnPage = toString(tree);
    const cjkMatches = textOnPage.match(/[一-鿿]/g);
    const cjkCount = cjkMatches ? cjkMatches.length : 0;
    const wordMatches = textOnPage
      .replace(/[一-鿿]/g, " ")
      .match(/[A-Za-z0-9_]+/g);
    const wordCount = wordMatches ? wordMatches.length : 0;
    const minutes = Math.max(1, Math.ceil(cjkCount / 400 + wordCount / 200));
    data.astro.frontmatter.minutesRead = `${minutes} min read`;
  };
}
