import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://jino0.github.io/",
    title: "jino0’s bBlog",
    description: "记录算法、数据结构与软件工程实践的个人技术专栏。",
    author: "jino0",
    profile: "https://github.com/Jino0",
    ogImage: "default-og.png",
    lang: "zh-CN",
    timezone: "Asia/Shanghai",
    dir: "ltr",
  },
  posts: {
    perPage: 9,
    perIndex: 6,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: false,
    showArchives: false,
    showBackButton: true,
    editPost: { enabled: false },
    search: "pagefind",
    toc: true,
  },
  socials: [{ name: "github", url: "https://github.com/Jino0" }],
  shareLinks: [
    { name: "x", url: "https://x.com/intent/post?url=" },
    { name: "telegram", url: "https://t.me/share/url?url=" },
    { name: "mail", url: "mailto:?subject=See%20this%20post&body=" },
  ],
  giscus: {
    enable: true,
    repo: "Jino0/jino0.github.io",
    repoId: "", // TODO(M-02): 填入 giscus.app 生成的 repoId
    category: "Comments",
    categoryId: "", // TODO(M-02): 填入 giscus.app 生成的 categoryId
    mapping: "pathname",
    lang: "zh-CN",
  },
  analytics: {
    cloudflareToken: "", // TODO(M-05): 填入 Cloudflare Web Analytics token（或通过环境变量 PUBLIC_CF_WEB_ANALYTICS_TOKEN 注入）
  },
});
