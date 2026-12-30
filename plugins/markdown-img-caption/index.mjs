/**
 * 单图图注插件
 *
 * 图片独占一行（可被链接包裹），alt 不像文件名（不含图片后缀）时
 * 在图片下方补一条居中图注，与轮播图注同风格：
 *
 *   ![光·遇 - 最高画质 - 90fps](./a.png)
 *     → <img …><span class="md-img-caption">光·遇 - 最高画质 - 90fps</span>
 *
 * 「独占一行」= 前面是段首 / 软换行 / <br>，后面到行尾没有其它行内
 * 内容 —— 既包括独立成段的图片，也包括「文字段落软换行后紧跟图片行」
 * 的常见写法（图片与文字之间没有空行）。
 *
 * 以下情况保持原样、不加图注：
 *   - alt 为空，或含图片后缀（如 ![IMG_20220724_210517R.jpg](…)）——
 *     后缀备注视为没写说明、只是顺手留下的文件名
 *   - 图片带 IAL 排版 class（如 {: class=right}）——排版属性优先，
 *     浮动等版式不能被图注破坏
 *   - 与文字同排的行内图片（图片前有文字 / 图片后有同行内容）
 *   - 轮播里的图片（父级是 .md-carousel-slide，有自己的图注机制）
 *
 * 插件顺序：必须排在 markdown-ial 之后（行内 IAL 已消化成图片属性，
 * 段落里不再有 IAL 文本残留），markdown-carousel 之后天然不会碰到
 * 轮播图片（轮播的图片父级不是 <p>）。
 *
 * 注意：.md 的渲染结果缓存在 .astro/data-store.json（dev）与
 * node_modules/.astro/data-store.json（sync/build），改完本插件后需
 * 删掉两者（yarn clean-cache:all）再构建，未变更的 .md 才会重新渲染。
 */

/** 图片后缀：alt 里含后缀即视为文件名式备注，不显示图注 */
const IMG_EXT_RE = /\.(png|jpe?g|gif|webp|avif|svg|bmp|tiff?|heic|heif|ico)\b/i;

/** 纯空白文本节点（软换行 / 缩进） */
const BLANK_RE = /^[ \t\r\n]*$/;

/** @param {string} tag @param {Record<string, any>} props @param {any[]} children */
function el(tag, props, children) {
	return { type: 'element', tagName: tag, properties: props, children };
}

/** @param {string} value */
function text(value) {
	return { type: 'text', value };
}

/** 图片是否带 IAL 排版 class（md-ial 写入的 class / className） */
function hasClass(img) {
	const props = img.properties ?? {};
	const c = props.className ?? props.class;
	return Array.isArray(c) ? c.length > 0 : typeof c === 'string' && c !== '';
}

/**
 * target 在 parent 里是否「独占一行」：
 *   前面是段首 / 空白 / <br>（hast 元素或 raw HTML）/ 以换行结尾的文本（软换行），
 *   后面是段尾 / 空白 / <br> / 以换行开头的文本。
 * 注意：ctx 交付的 node 与 parent.children 里的节点不是同一个 JS
 * 对象（跨 NAPI 边界），必须用 ctx.indexOf 定位，不能引用相等比较。
 * @param {any} ctx @param {any} parent @param {any} target
 */
function onOwnLine(ctx, parent, target) {
	const idx = ctx.indexOf(target);
	if (idx === undefined) return false;
	const kids = parent.children ?? [];
	const prev = kids[idx - 1];
	const next = kids[idx + 1];
	const isBr = (n) =>
		(n.type === 'element' && n.tagName === 'br') ||
		(n.type === 'raw' && /<br\b/i.test(n.value)); // 正文里的显式 <br>
	const prevOK =
		!prev || isBr(prev) || (prev.type === 'text' && /\n\s*$/.test(prev.value));
	const nextOK =
		!next || isBr(next) || (next.type === 'text' && /^\s*\n/.test(next.value));
	return prevOK && nextOK;
}

/** 插件本体 */
export const mdImgCaption = {
	name: 'stapxs-md-img-caption',
	element: {
		filter: ['img'],
		/**
		 * @param {any} node
		 * @param {any} ctx
		 */
		visit(node, ctx) {
			const alt = node.properties?.alt;
			if (typeof alt !== 'string' || !alt.trim()) return;
			if (IMG_EXT_RE.test(alt)) return; // 文件名式备注
			if (hasClass(node)) return; // 带 IAL 排版属性（如 class=right）

			// 目标节点：图片本身，或恰好包住这张图的链接 [![alt](img)](link)
			let target = node;
			let parent = ctx.parent(node);
			if (parent?.type === 'element' && parent.tagName === 'a') {
				// 链接里必须只有这张图（周围无文字）
				const idx = ctx.indexOf(node);
				if (idx === undefined) return;
				const only = (parent.children ?? []).every(
					(child, i) =>
						i === idx ||
						(child.type === 'text' && BLANK_RE.test(child.value)),
				);
				if (!only) return;
				target = parent;
				parent = ctx.parent(parent);
			}

			// 必须在 <p> 里且独占一行
			if (parent?.type !== 'element' || parent.tagName !== 'p') return;
			if (!onOwnLine(ctx, parent, target)) return;

			// alt 已经是图片的可访问名称，图注只做视觉展示，避免重复朗读
			ctx.insertAfter(
				target,
				el(
					'span',
					{ className: ['md-img-caption'], 'aria-hidden': 'true' },
					[text(alt)],
				),
			);
		},
	},
};
