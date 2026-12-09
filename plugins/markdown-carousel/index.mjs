/**
 * 文章轮播图插件
 *
 * 同一段落里连续多行图片，段尾跟一个块级 IAL（kramdown 风格）标记：
 *
 *   ![说明一](a.png)
 *   ![说明二](b.png)
 *   {: .carousel}
 *
 * 整段重构为 <figure class="md-carousel"> 横向 scroll-snap 轨道；
 * 图片 alt 非空时输出为图注。控制按钮 / 圆点 / 计数由
 * src/scripts/mdCarousel.ts 在客户端按需补齐（渐进增强）：
 * 无 JS 时轨道本身仍可触屏滑动、聚焦后键盘滚动。
 *
 * 插件顺序：必须排在 markdown-ial 之前 —— 段尾的块级 IAL 若留给
 * markdown-ial，会被误当作最后一张图片的行内 IAL 吸进 <img>；
 * 反过来，轮播图片行内残留的 IAL 文本节点会原样保留在 slide 里，
 * 由之后执行的 markdown-ial 正常消化。
 *
 * 注意：.md 的渲染结果缓存在 .astro/data-store.json 与
 * node_modules/.astro/data-store.json，改完本插件后需删掉两者
 * （yarn clean-cache:all）再构建，未变更的 .md 才会重新渲染。
 */
import { parseIAL } from '../markdown-ial/index.mjs';

/** 行尾块级 IAL：独立成行的 {: ...}，允许前后空白，必须延伸到文本末尾 */
const TRAILING_IAL_RE = /(?:^|[\n\r])[ \t]*\{:([^}]*)\}[ \t\r\n]*$/;

/** 纯 IAL 文本节点（一个或多个连续的 {: ...}，仅夹空白）：属于紧邻的前一张图 */
const IAL_ONLY_RE = /^(?:[ \t\r\n]*\{:[^}]*\})+[ \t\r\n]*$/;

/** 空白（含换行）文本节点：段落里的结构性软换行 */
const BLANK_RE = /^[ \t\r\n]*$/;

/** @param {string} tag @param {Record<string, any>} props @param {any[]} children */
function el(tag, props, children) {
	return { type: 'element', tagName: tag, properties: props, children };
}

/** @param {string} value */
function text(value) {
	return { type: 'text', value };
}

/** @typedef {{ img: any, extra: any[] }} Slide */

/**
 * 校验并拆分轮播段落的子节点：只允许图片、结构性空白
 * （软换行 / 硬换行）与紧跟图片的 IAL 文本。
 * @param {any[]} kids 段落子节点（不含段尾块级 IAL 文本）
 * @returns {{ slides: Slide[] } | { error: string }}
 */
function collectSlides(kids) {
	/** @type {Slide[]} */
	const slides = [];
	for (const child of kids) {
		if (child.type === 'element' && child.tagName === 'img') {
			slides.push({ img: child, extra: [] });
		} else if (child.type === 'element' && child.tagName === 'br') {
			// 硬换行视作分图空白，丢弃
		} else if (child.type === 'text') {
			if (BLANK_RE.test(child.value)) continue;
			if (IAL_ONLY_RE.test(child.value)) {
				const cur = slides[slides.length - 1];
				if (!cur) return { error: '行内 IAL 出现在第一张图片之前' };
				cur.extra.push(child);
			} else {
				return { error: '段落里混入了文字（文字需放在轮播段落之外）' };
			}
		} else {
			return { error: '段落里出现了图片以外的元素' };
		}
	}
	return { slides };
}

/** 插件本体 */
export const mdCarousel = {
	name: 'stapxs-md-carousel',
	element: {
		// Rust 侧只把 <p> 节点送进来
		filter: ['p'],
		/**
		 * @param {any} node
		 * @param {any} ctx
		 */
		visit(node, ctx) {
			const kids = node.children ?? [];
			const last = kids[kids.length - 1];
			if (last?.type !== 'text') return;

			// 段尾必须是块级 IAL 且带 .carousel
			const m = TRAILING_IAL_RE.exec(last.value);
			if (!m) return;
			const attrs = parseIAL(m[1]);
			if (!attrs?.className?.includes('carousel')) return;

			/** 构建期告警带上文章文件名，方便定位 */
			const file = ctx.fileURL?.pathname
				? ctx.fileURL.pathname.split('/').pop()
				: '';
			/** @param {string} msg */
			const warn = (msg) =>
				console.warn(`[carousel] ${msg}${file ? `（${file}）` : ''}`);

			// 段尾 IAL 之前的残留文字可能是最后一张图的行内 IAL
			//（两行相邻时在同一个文本节点里），并回校验队列交给它对应的图
			const rest = last.value.slice(0, m.index);
			const content = rest.trim()
				? [...kids.slice(0, -1), text(rest)]
				: kids.slice(0, -1);
			const result = collectSlides(content);
			if ('error' in result) {
				warn(`轮播标记未生效：${result.error}，已保留原段落`);
				return;
			}
			const { slides } = result;
			if (slides.length === 0) return; // 段落里没有图片：不是轮播，按字面保留
			if (slides.length === 1) {
				warn('轮播至少需要两张图片，已保留原段落');
				return;
			}

			// 整段替换：块级 IAL 与段落原文一起丢弃，无需单独清理
			//（残留的行内 IAL 已并入对应 slide，由之后执行的 markdown-ial 消化）

			// 除 .carousel 外的类与 id 透传到容器上（给样式留个出口）
			/** @type {Record<string, any>} */
			const figureProps = { className: ['md-carousel'] };
			const extraClasses = [
				...attrs.className.filter((c) => c !== 'carousel'),
				...(typeof attrs.class === 'string' && attrs.class
					? attrs.class.trim().split(/\s+/)
					: []),
			];
			if (extraClasses.length) figureProps.className.push(...extraClasses);
			if (attrs.id) figureProps.id = attrs.id;

			/** @type {any[]} */
			const slideNodes = [];
			for (const { img, extra } of slides) {
				const children = [img, ...extra];
				const alt = img.properties?.alt;
				if (typeof alt === 'string' && alt) {
					// alt 已经是图片的可访问名称，图注只做视觉展示，避免重复朗读
					children.push(
						el('span', {
							className: ['md-carousel-caption'],
							'aria-hidden': 'true',
						}, [text(alt)]),
					);
				}
				slideNodes.push(el('div', { className: ['md-carousel-slide'] }, children));
			}

			ctx.replaceNode(
				node,
				el('figure', figureProps, [
					el(
						'div',
						{
							className: ['md-carousel-track'],
							tabIndex: 0,
							role: 'group',
							'aria-roledescription': '轮播图',
							'aria-label': `图片轮播，共 ${slides.length} 张，可用左右方向键切换`,
						},
						slideNodes,
					),
				]),
			);
		},
	},
};
