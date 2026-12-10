// LQIP 方案来源: https://blog.cosine.ren/post/astro-lqip-implementation

import lqipData from "@constants/lqips.json";

const lqips: Record<string, string> = lqipData as Record<string, string>;

const DEFAULT_GRADIENT =
	"linear-gradient(135deg, #d6d3d1 0%, #a8a29e 50%, #d6d3d1 100%)";

function normalizePath(p: string): string {
	return p.replace(/\/\.\//g, "/").replace(/\/+/g, "/");
}

/**
 * 将 LQIP 紧凑格式（18 字符 hex）解码为 CSS 线性渐变
 * 格式：6e3b38ae7472af7574 → linear-gradient(135deg, #6e3b38 0%, #ae7472 50%, #af7574 100%)
 */
export function getLqipGradient(
	src: string,
	basePath?: string,
	isPublic?: boolean,
): string | undefined {
	if (isPublic) {
		// public 图片：key 格式为 public:xxx（去掉开头的 /）
		const relativePath = src.replace(/^\//, "");
		const compact = lqips[`public:${relativePath}`] || lqips[relativePath];
		if (compact?.length !== 18) return undefined;
		const c1 = `#${compact.slice(0, 6)}`;
		const c2 = `#${compact.slice(6, 12)}`;
		const c3 = `#${compact.slice(12, 18)}`;
		return `linear-gradient(135deg, ${c1} 0%, ${c2} 50%, ${c3} 100%)`;
	}

	// src 图片：key 格式为 src:xxx
	const fullPath = basePath ? normalizePath(`${basePath}/${src}`) : src;
	const compact =
		lqips[`src:${fullPath}`] ||
		lqips[`src:${src}`] ||
		lqips[fullPath] ||
		lqips[src];
	if (compact?.length !== 18) return undefined;

	const c1 = `#${compact.slice(0, 6)}`;
	const c2 = `#${compact.slice(6, 12)}`;
	const c3 = `#${compact.slice(12, 18)}`;
	return `linear-gradient(135deg, ${c1} 0%, ${c2} 50%, ${c3} 100%)`;
}

/** 判断是否为外部图片 */
export function isExternalImage(src: string): boolean {
	return (
		src.startsWith("http://") ||
		src.startsWith("https://") ||
		src.startsWith("data:")
	);
}

/** 获取 LQIP 内联样式 */
export function getLqipStyle(
	src: string,
	basePath?: string,
	isPublic?: boolean,
): string | undefined {
	if (isExternalImage(src)) return undefined;
	const gradient = getLqipGradient(src, basePath, isPublic);
	return gradient ? `background: ${gradient}` : undefined;
}

/** 获取 LQIP props（用于 Astro 组件），外部图片自动降级 */
export function getLqipProps(
	src: string,
	basePath?: string,
	isPublic?: boolean,
): { style: string } {
	if (isExternalImage(src)) return { style: "background: var(--muted)" };
	const style = getLqipStyle(src, basePath, isPublic);
	return { style: style || `background: ${DEFAULT_GRADIENT}` };
}

/**
 * 将图片标记为已加载（优先 await decode 避免大图解帧掉帧）
 */
function revealImage(img: HTMLImageElement, placeholder?: HTMLElement | null): void {
	const apply = () => {
		img.style.opacity = "1";
		img.dataset.imgState = "loaded";
		if (placeholder) placeholder.classList.add("loaded");
	};
	if (typeof img.decode === "function") {
		img.decode().then(apply, apply);
	} else {
		apply();
	}
}

/**
 * LQIP fade-in + 正文懒加载图片渐进显影（Shimmer 骨架 → Blur-up 解码清晰）
 * 纯函数（本模块被 frontmatter 导入，顶层不能有 DOM 副作用），
 * 监听器由 layout-init.ts 注册。
 */
export function initImageLoadFadeIn(): void {
	const placeholders =
		document.querySelectorAll<HTMLElement>(".lqip-placeholder");
	placeholders.forEach((placeholder) => {
		const container = placeholder.parentElement;
		if (!container) return;
		const img = container.querySelector<HTMLImageElement>("img, picture img");
		if (!img) return;

		if (img.complete && img.naturalWidth > 0) {
			revealImage(img, placeholder);
		} else {
			img.dataset.imgState = "loading";
			// 弱网兜底：6 秒还没加载完就收起 shimmer，露出 LQIP 渐变，避免一直空白等待
			window.setTimeout(() => {
				if (img.dataset.imgState !== "loading") return;
				img.dataset.imgState = "stalled";
				img.style.opacity = "0";
				placeholder.classList.add("loaded");
			}, 6000);
			img.addEventListener(
				"load",
				() => revealImage(img, placeholder),
				{ once: true },
			);
			img.addEventListener(
				"error",
				() => {
					if (!container.classList.contains("cover-image-container")) {
						placeholder.classList.add("loaded");
					}
					img.dataset.imgState = "loaded";
				},
				{ once: true },
			);
		}
	});

	// 正文懒加载图片渐进显影 + 临近视口预解码
	const bodyImgs = document.querySelectorAll<HTMLImageElement>(
		".custom-md img:not([data-lqip-init]):not(.plantuml-image):not(.no-lazy-fx)",
	);
	if (!bodyImgs.length) return;

	const nearObserver =
		"IntersectionObserver" in window
			? new IntersectionObserver(
					(entries) => {
						entries.forEach((entry) => {
							if (!entry.isIntersecting) return;
							const target = entry.target as HTMLImageElement;
							nearObserver?.unobserve(target);
							if (target.complete && target.naturalWidth > 0) {
								revealImage(target, null);
							}
						});
					},
					{ rootMargin: "260px 0px" },
				)
			: null;

	bodyImgs.forEach((img) => {
		if (img.closest(".katex, .expressive-code, .avatar-ring")) return;
		img.setAttribute("data-lqip-init", "1");
		const figure = img.closest("figure");

		const markLoaded = () => {
			revealImage(img, null);
			if (figure) figure.classList.add("img-loaded");
		};

		if (img.complete && img.naturalWidth > 0) {
			markLoaded();
			return;
		}

		img.dataset.imgState = "loading";
		if (figure) figure.classList.add("img-loading");

		img.addEventListener(
			"load",
			() => {
				if (figure) figure.classList.remove("img-loading");
				markLoaded();
			},
			{ once: true },
		);
		img.addEventListener(
			"error",
			() => {
				if (figure) figure.classList.remove("img-loading");
				img.dataset.imgState = "loaded";
			},
			{ once: true },
		);

		nearObserver?.observe(img);
	});
}
