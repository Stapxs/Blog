/**
 * 文章轮播图（.md-carousel）
 *
 * 构建期插件只输出轨道与图片（图注在 slide 内）；这里按需补上
 * 左右按钮、底部信息行（图注左对齐 + 圆点 / 计数右对齐）。
 * 滚动定位走 CSS scroll-snap：JS 只负责跳转与状态同步，
 * 无 JS 时轨道仍可触屏滑动、图注随图显示。
 */

/** 当前是否允许平滑滚动（尊重系统动效偏好） */
function motionOK(): boolean {
	return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** 读取轨道当前落在第几张（按 scrollLeft 与 slide 宽度对齐计算） */
function currentIndex(track: HTMLElement, total: number): number {
	const w = track.clientWidth;
	if (w <= 0) return 0;
	const i = Math.round(track.scrollLeft / w);
	return Math.min(Math.max(i, 0), total - 1);
}

function setup(fig: HTMLElement): void {
	const track = fig.querySelector<HTMLElement>(':scope > .md-carousel-track');
	if (!track) return;
	const slides = Array.from(
		track.querySelectorAll<HTMLElement>(':scope > .md-carousel-slide'),
	);
	const total = slides.length;
	if (total < 2) return;

	/* 图注挪出轨道，汇入底部信息行（图注左对齐 + 圆点右对齐）；
	 * 无 JS 时图注保留在 slide 内随图滚动 */
	const captions = slides.map((slide) => {
		const cap = slide.querySelector<HTMLElement>(
			':scope > .md-carousel-caption',
		);
		const text = cap?.textContent ?? '';
		cap?.remove();
		return text;
	});

	/* 非首张图片懒加载（构建期 HTML 不预设，无 JS 时保持全部立即加载） */
	for (let i = 1; i < total; i++) {
		const img = slides[i].querySelector('img');
		if (img) {
			img.loading = 'lazy';
			img.decoding = 'async';
		}
	}

	/* ================= 控件 ================= */
	const makeBtn = (dir: 'prev' | 'next', icon: string, label: string) => {
		const btn = document.createElement('button');
		btn.type = 'button';
		btn.className = `md-carousel-btn md-carousel-${dir}`;
		btn.setAttribute('aria-label', label);
		btn.innerHTML = `<span class="pixelart-icons-font-${icon}" aria-hidden="true"></span>`;
		return btn;
	};
	const prev = makeBtn('prev', 'arrow-left', '上一张');
	const next = makeBtn('next', 'arrow-right', '下一张');

	const dots = document.createElement('div');
	dots.className = 'md-carousel-dots';
	const dotEls = slides.map((_, i) => {
		const dot = document.createElement('button');
		dot.type = 'button';
		dot.className = 'md-carousel-dot';
		dot.setAttribute('aria-label', `第 ${i + 1} 张`);
		dot.addEventListener('click', () => goTo(i));
		return dot;
	});
	dotEls.forEach((d) => dots.appendChild(d));

	const captionEl = document.createElement('span');
	captionEl.className = 'md-carousel-caption';
	captionEl.setAttribute('aria-hidden', 'true');

	const footer = document.createElement('div');
	footer.className = 'md-carousel-footer';
	footer.append(captionEl, dots);

	fig.append(prev, next, footer);

	/* ================= 状态同步与跳转 ================= */
	let index = 0;

	const update = () => {
		index = currentIndex(track, total);
		captionEl.textContent = captions[index];
		dotEls.forEach((d, i) =>
			d.setAttribute('aria-current', i === index ? 'true' : 'false'),
		);
		prev.disabled = index === 0;
		next.disabled = index === total - 1;
	};

	const goTo = (i: number) => {
		const target = Math.min(Math.max(i, 0), total - 1);
		track.scrollTo({
			left: target * track.clientWidth,
			behavior: motionOK() ? 'smooth' : 'auto',
		});
	};

	prev.addEventListener('click', () => goTo(index - 1));
	next.addEventListener('click', () => goTo(index + 1));

	/* 轨道聚焦后：方向键按整张切换（原生滚动 40px 步进会被 snap 拉回原位） */
	fig.addEventListener('keydown', (e) => {
		if (e.key === 'ArrowLeft') {
			e.preventDefault();
			goTo(index - 1);
		} else if (e.key === 'ArrowRight') {
			e.preventDefault();
			goTo(index + 1);
		}
	});

	/* 触屏 / 惯性滚动：被动监听即可，snap 落点由 CSS 保证 */
	track.addEventListener('scroll', update, { passive: true });
	update();
}

export function initMdCarousel(): void {
	const figures = document.querySelectorAll<HTMLElement>(
		'figure.md-carousel:not([data-md-carousel])',
	);
	for (const fig of figures) {
		fig.dataset.mdCarousel = ''; // 防重复挂载
		setup(fig);
	}
}
