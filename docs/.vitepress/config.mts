import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "path";
import { defineConfig } from "@blog/theme/node";
import packageJSON from "../../package.json";
import { baseUrl, blogTheme, extraHead, rewrites } from "./blog-theme";
import Components from "unplugin-vue-components/vite";
import AutoImport from "unplugin-auto-import/vite";
import UnoCSS from "unocss/vite";
import Icons from "unplugin-icons/vite";
import IconsResolver from "unplugin-icons/resolver";
import { postsHMRPlugin } from "./plugins/posts-hmr";
import { blogContentPlugin } from "../../src/utils/node/vitePlugins";

const faviconVersion = createHash("sha256")
  .update(readFileSync(path.join(__dirname, "../public/favicon.ico")))
  .digest("hex")
  .slice(0, 12);

export default defineConfig({
  extends: blogTheme,
  cleanUrls: true,
  rewrites,
  sitemap: { hostname: baseUrl },
  transformPageData(page) {
    if (page.relativePath === "404.md") return;
    const route = page.relativePath.replace(/(^|\/)index\.md$/, "$1").replace(/\.md$/, "");
    const href = new URL(route, `${baseUrl}/`).href;
    (page.frontmatter.head ??= []).push(["link", { rel: "canonical", href }]);
  },
  lang: "zh-cn",
  title: "Ryan",
  titleTemplate: "Ryan 的扯淡日记",
  description: "Ryan 的扯淡日记",
  head: [
    ["link", { rel: "icon", href: `/favicon.ico?v=${faviconVersion}` }],
    ...extraHead,
  ],
  vite: {
    server: {
      host: "0.0.0.0",
      watch: {
        // 监听 posts.json 文件变化以支持热更新
        ignored: ['!**/src/data/posts.json']
      }
    },
    resolve: {
      alias: {
        "@blog/theme": path.join(__dirname, "../../src/index.ts"),
        "@blog": path.join(__dirname, "../../src"),
      },
    },
    optimizeDeps: {
      exclude: ["vitepress-plugin-tabs"],
    },
    // @ts-ignore
    bulid: {
      terserOptions: {
        compress: {
          drop_console: false,
        },
      },
    },
    plugins: [
      blogContentPlugin(),
      postsHMRPlugin(), // 添加 posts.json 热更新插件
      {
        name: "blog-permalinks",
        configureServer(server) {
          const refresh = (file: string) => {
            if (file.endsWith(".md")) server.watcher.emit("change", __filename);
          };
          server.watcher.on("add", refresh).on("unlink", refresh);
        },
      },
      Icons(),
      UnoCSS(),
      // https://github.com/antfu/unplugin-auto-import
      AutoImport({
        imports: ["vue", "@vueuse/core"],
        dts: "../types/auto-imports.d.ts",
        dirs: [
          "./doc/.vitepress/",
          "./src/components",
          "./src/composables",
          "./src/utils",
          "./src/types",
        ],
        vueTemplate: true,
        eslintrc: {
          enabled: true,
        },
      }),
      // https://github.com/antfu/vite-plugin-components
      Components({
        dts: true,
        dirs: ["./src/components", "./", "src"],
        resolvers: [IconsResolver()],
      }),
    ],
  },
  themeConfig: {
    outline: [2, 4],
    outlineTitle: "文章目录",
    search: {
      provider: "local",
    },
    footer: {
      message: `Power By <a target="_blank" href="https://theme.sugarat.top/"> @blog/theme@${packageJSON.version} </a>`,
      copyright: "MIT License | Copyright © Ryan Zhang",
    },
    nav: [
      {
        text: "AI 打铁铺",
        link: "/专题系列/AI 打铁铺/",
      },

      {
        text: "Web 前端",
        items: [
          {
            text: "重学前端",
            link: "/专题系列/Web 前端/重学前端/",
          },
          {
            text: "疑难杂症",
            link: "/专题系列/Web 前端/疑难杂症/",
          },
          {
            text: "JS 速查表",
            link: "/专题系列/Web 前端/JS 速查表/",
          },
        ],
      },

      {
        text: "其他",
        items: [
          {
            text: "博客配置",
            link: "/专题系列/其他/博客配置/",
          },
          {
            text: "我的开源",
            link: "/p/tfs847",
          },
        ],
      },
      {
        text: `关于我`,
        link: "/aboutme",
      },

      // {
      //   text: '线上作品',
      //   items: [
      //     {
      //       text: '轻取(文件收集)',
      //       link: 'https://ep2.sugarat.top'
      //     },
      //     {
      //       text: '个人图床',
      //       link: 'https://imgbed.sugarat.top'
      //     },
      //     {
      //       text: '考勤小程序',
      //       link: 'https://hdkq.sugarat.top/'
      //     },
      //     {
      //       text: '时光恋人',
      //       link: 'https://lover.sugarat.top'
      //     },
      //     {
      //       text: '在线简历生成',
      //       link: 'https://resume.sugarat.top/'
      //     }
      //   ]
      // }
    ],
    socialLinks: [
      {
        icon: "github",
        link: "https://github.com/rennzhang",
      },
    ],
    editLink: {
      // https://github.com/rennzhang/blog/blob/main/docs/changelog.md
      pattern: "https://github.com/rennzhang/blog/blob/main/docs/:path",
      text: "去 GitHub 上编辑内容",
    },
    lastUpdatedText: "上次更新于",
  },
  lastUpdated: true,
  ignoreDeadLinks: true,
});
