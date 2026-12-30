// @ts-check

import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { linkCards, linkCardsAssets, setLinkCardsSite } from './plugins/link-cards/index.mjs';
import { mdAlerts } from './plugins/markdown-alerts/index.mjs';
import { mdIal } from './plugins/markdown-ial/index.mjs';
import { mdCarousel } from './plugins/markdown-carousel/index.mjs';
import { mdImgCaption } from './plugins/markdown-img-caption/index.mjs';
import { headingAnchors } from './plugins/heading-anchors/index.mjs';
import { pixelDark, pixelLight } from './plugins/shiki-pixel-themes.mjs';
import { generatePhotosJson, PHOTOS_DIR } from './scripts/photos-exif.mjs';
import { computeSiteVersion, writeVersionFile } from './scripts/site-version.mjs';

/** @typedef {import('astro').AstroIntegration} AstroIntegration */
/** @typedef {import('astro').AstroIntegrationLogger} AstroIntegrationLogger */

/**
 * 相簿数据集成：构建 / dev 启动时扫描 src/assets/photos 的 EXIF
 * （拍摄时间、设备、镜头、曝光参数）生成 src/data/photos.json；
 * dev 期监听照片目录，丢照片 / 删照片后自动重新生成。
 * @returns {AstroIntegration}
 */
function photosExif() {
	/** @param {AstroIntegrationLogger} logger */
	const run = async (logger) => {
		await generatePhotosJson({ log: (m) => logger.info(m) }).catch((err) =>
			logger.error(`生成 photos.json 失败：${err?.message ?? err}`),
		);
	};
	return {
		name: 'photos-exif',
		hooks: {
			'astro:config:setup': ({ logger }) => run(logger),
			'astro:server:setup': ({ server, logger }) => {
				server.watcher.add(PHOTOS_DIR);
				/** @type {ReturnType<typeof setTimeout> | undefined} */
				let timer;
				// 照片文件较大，复制 / 导出过程会触发多次事件：防抖后重新生成
				server.watcher.on('all', (_event, file) => {
					if (!file?.startsWith(PHOTOS_DIR)) return;
					clearTimeout(timer);
					timer = setTimeout(() => void run(logger), 300);
				});
			},
		},
	};
}

// https://astro.build/config
const SITE_URL = 'https://blog.stapxs.cn';
setLinkCardsSite(SITE_URL);

// 站点版本号：命令启动时计算一次，写入 public/version.json，并经
// vite.define 注入每个页面 —— 供前端「站点更新自动刷新」脚本比对
// （详见 README「站点更新自动刷新」）
const SITE_VERSION = computeSiteVersion();
writeVersionFile(SITE_VERSION);

export default defineConfig({
	site: SITE_URL,
	integrations: [react(), mdx(), sitemap(), photosExif(), linkCardsAssets()],
	markdown: {
		processor: satteri({
			// mdAlerts 需要在最前面执行，它的内容物需要保持原样
			// headingAnchors 先于内置 heading-ids 设好标题 id 并追加锚点
			// mdCarousel 必须在 mdIal 之前：段尾块级 IAL（{: .carousel}）
			// 不能被 mdIal 当作图片的行内 IAL 吃掉
			// mdImgCaption 必须在 mdIal 之后：行内 IAL 消化成图片属性后，
			// 才能识别「带排版 class 的图片不补图注」
			hastPlugins: [
				mdAlerts,
				linkCards,
				mdCarousel,
				mdIal,
				mdImgCaption,
				headingAnchors,
			],
		}),
		/* 代码高亮 */
		syntaxHighlight: 'shiki',
		shikiConfig: {
			themes: { light: pixelLight, dark: pixelDark },
			defaultColor: false,
		},
	},
	fonts: [
		{
			provider: fontProviders.local(),
			name: 'Fusion Pixel 12px Monospaced SC',
			cssVariable: '--font-pixel',
			fallbacks: ['monospace'],
			options: {
				variants: [
					{
						src: ['./src/assets/fonts/fusion-pixel-12px-monospaced-sc.woff2'],
						weight: 400,
						style: 'normal',
						display: 'swap',
					},
				],
			},
		},
	],
	vite: {
		define: {
			// 渲染期把版本号替换进每个页面（src/layouts/Root.astro 的 meta）
			__SITE_VERSION__: JSON.stringify(SITE_VERSION),
		},
	},
});
