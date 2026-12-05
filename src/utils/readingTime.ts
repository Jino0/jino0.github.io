export function getReadingTime(text: string): string {
  const cleaned = (text ?? "")
    .replace(/```[\s\S]*?```/g, match => match.replace(/```[^\n]*/g, ""))
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#>*_~`|-]/g, " ");

  const cjkMatches = cleaned.match(/[一-鿿]/g);
  const cjkCount = cjkMatches ? cjkMatches.length : 0;

  const nonCjk = cleaned.replace(/[一-鿿]/g, " ");
  const wordMatches = nonCjk.match(/[A-Za-z0-9_]+/g);
  const wordCount = wordMatches ? wordMatches.length : 0;

  const minutes = Math.max(1, Math.ceil(cjkCount / 400 + wordCount / 200));
  return `${minutes} min read`;
}
