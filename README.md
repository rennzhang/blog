安装依赖

```sh
pnpm install
```

开发启动

```sh
pnpm dev
```

在 `docs/` 下新增 Markdown 文章，本地开发和构建会自动把六位 `id` 写进文件头。提交时带上它，发布环境遇到缺失、重复或非法 ID 会停止构建。复制文章时删掉副本的 `id`，改名或移动原文时保留它。

文章相互引用使用 `/p/文章ID`，可追加 `#章节`。首页、关于、时间线、`layout: page` 独立页以及带 `sidebar.title` 的栏目 `index.md` 保留原路径。`docs/p/` 保留给短链接。`vercel.json` 保存迁移前的旧址，移动文件时无需调整。

构建产物

```sh
pnpm build
```

预览构建产物

```sh
pnpm serve
```
