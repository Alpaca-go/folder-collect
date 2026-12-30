# Wang Qi · Selected Works

使用 Node.js 24 和 npm。在项目根目录运行 `npm ci` 安装依赖，`npm run dev` 启动本地开发。

## 本地构建

运行 `npm run build`，再用 `npm run preview -- --host 127.0.0.1` 检查生产版本。静态站点根目录为 `dist/`。预览和交付都只需要其中的文件，通过 HTTP 打开，不要直接双击 HTML。站点使用根路径，视频播放和拖动进度条需要服务器支持 HTTP Range。

正式地址确定后，在 `.env.local` 或构建环境中设置 `VITE_SITE_URL` 为网站的 HTTPS 根地址，末尾不带斜杠，再重新构建。未设置时，分享图使用相对站点根目录的路径 `/share.jpg`。

## 素材维护

- 页面使用 `src/web-assets/` 中的 WebP、MP4、视频封面和字体。Inter 拉丁字形和授权文本位于 `public/fonts/`。常规开发和构建无需原始素材。
- 更换柜子背景、文件夹纸张或分类颜色后，使用下文的 sharp 环境运行 `node scripts/prepare-surfaces.cjs`，将更新后的 `src/web-assets/surfaces/` 一并提交。该脚本生成手机背景、三组着色纸张和共用阴影，避免滑动时重复计算滤镜。
- 重新转码时传入外部备份中的素材根目录，例如 `node scripts/prepare-media.cjs "D:/backup/assets"`。该目录下应直接包含 `brand`、`cabinet`、`package` 等原始子目录。此命令会重新生成网页素材，支持 `--images-only` 或 `--videos-only`。脚本使用独立的 sharp 0.35.6 和带 libx264 的 FFmpeg，不属于网站依赖。可用 `npm install --prefix .local-tools --no-save sharp@0.35.6` 单独安装并把 `NODE_PATH` 指向该目录下的 `node_modules`。若 FFmpeg 不在 PATH 中，可将环境变量 `FFMPEG` 设为可执行文件路径。
- 项目顺序和分类位于 `src/data/portfolioProjects.ts`。更换视频时同步更新 `src/config/folderInnerCardArt.ts` 里的时长，未播放时页面只加载封面。
- 更换作品数量或年份时同步检查 `index.html`、`public/share.jpg` 与首页标题。
