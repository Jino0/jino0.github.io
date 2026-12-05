#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const SOURCE_ROOT =
  process.env.LEGACY_POSTS_DIR || "/tmp/legacy-blog-backup/posts";
const TARGET_ROOT = path.resolve(process.cwd(), "src/content/posts");

const MIGRATION_MAP = [
  {
    sourceDir: "mac+hugo",
    slug: "mac-hugo-github-blog",
    title: "Mac+hugo+github 搭建个人博客",
    category: "tooling",
    tags: ["hugo"],
    cover: "hot-air-balloons.jpeg",
    draft: false,
  },
  {
    sourceDir: "tool/git",
    slug: "git-pro-notes",
    title: "git pro 读书笔记",
    category: "tooling",
    tags: ["git"],
    cover: "elephant-3458033__480.jpeg",
    draft: false,
  },
  {
    sourceDir: "DataAlgo/LinkedList",
    slug: "linked-list",
    title: "链表那个链",
    category: "data-structures",
    tags: ["linked-list"],
    cover: "balloons.jpeg",
    draft: false,
  },
  {
    sourceDir: "iOS/CommonDataStructures",
    slug: "ios-common-data-structures",
    title: "常用数据类型",
    category: "ios",
    tags: ["data"],
    cover: "emotions.jpeg",
    draft: true,
  },
  {
    sourceDir: "DataAlgo/String",
    slug: "string",
    title: "字符串那个串",
    category: "data-structures",
    series: "Algorithm Notes",
    seriesOrder: 1,
    tags: ["string"],
    cover: "hot-air-ballon-5528622__480.jpeg",
    draft: false,
  },
  {
    sourceDir: "DataAlgo/Array",
    slug: "array",
    title: "数组的那个组",
    category: "data-structures",
    series: "Algorithm Notes",
    seriesOrder: 2,
    tags: ["array"],
    cover: "hot-air-balloon-590126_1280.jpeg",
    draft: false,
  },
  {
    sourceDir: "DataAlgo/Greedy",
    slug: "greedy-algorithm",
    title: "贪心算法",
    category: "algorithm",
    series: "Algorithm Notes",
    seriesOrder: 3,
    tags: ["greedy"],
    cover: "hot_air_balloons.jpeg",
    draft: false,
  },
  {
    sourceDir: "DataAlgo/DP",
    slug: "dynamic-programming",
    title: "动态规划",
    category: "algorithm",
    series: "Algorithm Notes",
    seriesOrder: 4,
    tags: ["dp"],
    cover: "5450.jpeg",
    draft: false,
  },
  {
    sourceDir: "DataAlgo/BinaryTree",
    slug: "binary-tree",
    title: "二叉树",
    category: "data-structures",
    series: "Algorithm Notes",
    seriesOrder: 5,
    tags: ["binary-tree"],
    cover: "hot-air-balloon.jpeg",
    draft: false,
  },
  {
    sourceDir: "DataAlgo/Sort",
    slug: "top-10-sorting-algorithms",
    title: "十大经典排序",
    category: "algorithm",
    series: "Algorithm Notes",
    seriesOrder: 6,
    tags: ["sort"],
    cover: "pexels-kevin-bidwell.jpeg",
    draft: false,
  },
  {
    sourceDir: "DataAlgo/Sort-2",
    slug: "sort-algorithm-problems",
    title: "排序算法题",
    category: "algorithm",
    series: "Algorithm Notes",
    seriesOrder: 7,
    tags: ["sort"],
    cover: "pexels-lad-fury.jpeg",
    draft: false,
  },
  {
    sourceDir: "DataAlgo/BFS-DFS",
    slug: "bfs-dfs",
    title: "DFS && BFS",
    category: "algorithm",
    series: "Algorithm Notes",
    seriesOrder: 8,
    tags: ["bfs", "dfs"],
    cover: "pexels-detavernier-odile.jpeg",
    draft: false,
  },
  {
    sourceDir: "DataAlgo/BackTracking",
    slug: "backtracking",
    title: "回溯 算法",
    category: "algorithm",
    series: "Algorithm Notes",
    seriesOrder: 9,
    tags: ["backtracking"],
    cover: "pexels-brett-sayle.jpeg",
    draft: false,
  },
  {
    sourceDir: "DataAlgo/Stack",
    slug: "stack",
    title: "栈 相关",
    category: "data-structures",
    series: "Algorithm Notes",
    seriesOrder: 10,
    tags: ["stack"],
    cover: "pexels-pixabay.jpeg",
    draft: false,
    fallbackDescription: "栈相关高频算法题解析：最小栈等经典题目实现。",
  },
];

const IGNORED_IMAGES = new Set(["child.webp", "git-command.jpeg"]);
const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|svg|avif)$/i;

function parseFrontmatterAndBody(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    throw new Error("Missing YAML frontmatter delimiter");
  }
  const [, fmRaw, body] = match;
  const dateMatch = fmRaw.match(/^date:\s*([^\r\n]+)/m);
  const lastmodMatch = fmRaw.match(/^last[Mm]od:\s*([^\r\n]+)/m);
  if (!dateMatch) {
    throw new Error("Missing `date` in legacy frontmatter");
  }
  return {
    pubDatetime: dateMatch[1].trim(),
    modDatetime: lastmodMatch ? lastmodMatch[1].trim() : null,
    body,
  };
}

function extractDescription(body, entry) {
  const moreIdx = body.indexOf("<!--more-->");
  const lead = moreIdx >= 0 ? body.slice(0, moreIdx) : body.slice(0, 300);

  const plain = lead
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^>\s*/gm, "")
    .replace(/[`*_~#]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (plain.length > 0) {
    return plain.length > 140 ? `${plain.slice(0, 137)}...` : plain;
  }

  if (entry.fallbackDescription) {
    return entry.fallbackDescription;
  }

  const h2 = body.match(/^##\s+(.+)$/m);
  return h2
    ? `${entry.title}：${h2[1].trim()}等经典内容整理。`
    : `${entry.title} 笔记整理。`;
}

function cleanBody(rawBody, sourceDirAbs) {
  let body = rawBody.replace(/\r\n/g, "\n");

  // 1. Remove <!--more--> markers and collapse excess blank lines around them
  body = body.replace(/[ \t]*<!--\s*more\s*-->[ \t]*\n?/g, "\n");

  // 2. Convert Hugo admonition shortcodes to GitHub/Obsidian callouts
  body = body.replace(
    /\{\{<\s*admonition\s+(\w+)(?:\s+"[^"]*")?(?:\s+\w+)?\s*>\}\}\n?([\s\S]*?)\n?\{\{<\s*\/admonition\s*>\}\}/g,
    (_, rawType, inner) => {
      const type = rawType.toUpperCase();
      const lines = inner
        .trim()
        .split("\n")
        .map(line => (line.trim() ? `> ${line.trim()}` : ">"));
      return `> [!${type}]\n${lines.join("\n")}`;
    }
  );

  // 3. Fix code fence languages and trailing spaces
  body = body.replace(/^([ \t]*```)([^\n]*)$/gm, (_, fence, info) => {
    const trimmed = info.trim();
    if (!trimmed) return fence;
    if (trimmed === "安装命令") return `${fence}bash`;
    if (trimmed === "objectivec") return `${fence}objc`;
    return `${fence}${trimmed}`;
  });

  // 4. Convert HTML <img ...> tags (including <div align=center><img ...></div>) to Markdown
  body = body.replace(
    /<div[^>]*>\s*<img\s+[^>]*src=["']([^"']+)["'][^>]*>\s*<\/div>/gi,
    (_, src) => {
      const cleanSrc = src.replace(/^\.\//, "");
      const alt = path.parse(cleanSrc).name;
      return `![${alt}](./${cleanSrc})`;
    }
  );
  body = body.replace(
    /<img\s+[^>]*src=["']([^"']+)["'][^>]*>/gi,
    (_, src) => {
      const cleanSrc = src.replace(/^\.\//, "");
      const alt = path.parse(cleanSrc).name;
      return `![${alt}](./${cleanSrc})`;
    }
  );

  // 5. Normalize relative Markdown images & turn missing local images into TODO HTML comments
  body = body.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (full, alt, target) => {
    if (/^(https?:\/\/|data:|\/)/i.test(target)) {
      return full;
    }
    const filename = target.replace(/^\.\//, "");
    const diskPath = path.join(sourceDirAbs, filename);
    if (!fs.existsSync(diskPath)) {
      return `<!-- TODO: 补配图 ${filename} -->`;
    }
    return `![${alt}](./${filename})`;
  });

  // 6. Trim leading/excess blank lines
  body = body.replace(/\n{3,}/g, "\n\n").trimStart();
  return `${body.trimEnd()}\n`;
}

function buildFrontmatter(entry, pubDatetime, modDatetime, description) {
  const lines = ["---"];
  lines.push(`title: ${JSON.stringify(entry.title)}`);
  lines.push(`description: ${JSON.stringify(description)}`);
  lines.push(`pubDatetime: ${pubDatetime}`);
  if (modDatetime) {
    lines.push(`modDatetime: ${modDatetime}`);
  }
  lines.push(`category: ${JSON.stringify(entry.category)}`);
  lines.push(`tags: [${entry.tags.map(t => JSON.stringify(t)).join(", ")}]`);
  if (entry.series) {
    lines.push(`series: ${JSON.stringify(entry.series)}`);
    lines.push(`seriesOrder: ${entry.seriesOrder}`);
  }
  if (entry.cover) {
    lines.push(`cover: ${JSON.stringify(`./${entry.cover}`)}`);
  }
  lines.push(`draft: ${entry.draft ? "true" : "false"}`);
  lines.push("---");
  return `${lines.join("\n")}\n\n`;
}

function migrate() {
  if (!fs.existsSync(SOURCE_ROOT)) {
    throw new Error(`Legacy backup directory not found: ${SOURCE_ROOT}`);
  }

  fs.rmSync(TARGET_ROOT, { recursive: true, force: true });
  fs.mkdirSync(TARGET_ROOT, { recursive: true });

  let totalPosts = 0;
  let totalImages = 0;

  for (const entry of MIGRATION_MAP) {
    const srcDir = path.join(SOURCE_ROOT, entry.sourceDir);
    const srcMd = path.join(srcDir, "index.zh-cn.md");
    if (!fs.existsSync(srcMd)) {
      throw new Error(`Missing legacy markdown file: ${srcMd}`);
    }

    const raw = fs.readFileSync(srcMd, "utf8");
    const { pubDatetime, modDatetime, body: rawBody } =
      parseFrontmatterAndBody(raw);
    const description = extractDescription(rawBody, entry);
    const cleanedBody = cleanBody(rawBody, srcDir);

    const destDir = path.join(TARGET_ROOT, entry.slug);
    fs.mkdirSync(destDir, { recursive: true });

    // Copy all valid image assets in this directory (excluding explicitly ignored files)
    const dirFiles = fs.readdirSync(srcDir);
    const copiedImages = new Set();
    for (const file of dirFiles) {
      if (!IMAGE_EXT_RE.test(file) || IGNORED_IMAGES.has(file)) continue;
      fs.copyFileSync(path.join(srcDir, file), path.join(destDir, file));
      copiedImages.add(file);
    }

    // Assert cover exists on disk
    if (entry.cover) {
      const coverPath = path.join(destDir, entry.cover);
      if (!fs.existsSync(coverPath)) {
        throw new Error(
          `[${entry.slug}] Cover image missing on disk: ${coverPath}`
        );
      }
    }

    // Assert every relative ./ image referenced in cleaned body exists on disk
    const referencedRe = /!\[[^\]]*\]\(\.\/([^)\s]+)\)/g;
    let m;
    while ((m = referencedRe.exec(cleanedBody)) !== null) {
      const imgFile = m[1];
      const imgPath = path.join(destDir, imgFile);
      if (!fs.existsSync(imgPath)) {
        throw new Error(
          `[${entry.slug}] Referenced body image missing on disk: ${imgPath}`
        );
      }
    }

    const frontmatter = buildFrontmatter(
      entry,
      pubDatetime,
      modDatetime,
      description
    );
    fs.writeFileSync(
      path.join(destDir, "index.md"),
      `${frontmatter}${cleanedBody}`,
      "utf8"
    );

    totalPosts += 1;
    totalImages += copiedImages.size;
  }

  process.stdout.write(
    `${totalPosts} posts, ${totalImages} images verified\n`
  );
}

migrate();
