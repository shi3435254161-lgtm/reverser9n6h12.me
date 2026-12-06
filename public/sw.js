/* OVERTHINKER PWA Service Worker
 * 策略：
 *  - 导航请求（整页打开）：网络优先，失败回退缓存，再失败回首页
 *  - 静态资源（_astro / img / pio / pwa / fonts）：缓存优先 + 后台更新
 *  - 其余同源 GET：网络优先，缓存兜底
 * 页面切换走 Swup 的 fetch，同样命中本 worker，弱网下可从缓存秒开。
 */
const VERSION = "v3";
const STATIC_CACHE = `static-${VERSION}`;
const PAGE_CACHE = `pages-${VERSION}`;

const PRECACHE = [
	"/",
	"/manifest.webmanifest",
	"/pwa/icon-192.png",
	"/pwa/icon-512.png",
];

self.addEventListener("install", (event) => {
	event.waitUntil(
		caches
			.open(STATIC_CACHE)
			.then((cache) => cache.addAll(PRECACHE))
			.catch(() => undefined)
			.then(() => self.skipWaiting()),
	);
});

self.addEventListener("activate", (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) =>
				Promise.all(
					keys
						.filter((k) => k !== STATIC_CACHE && k !== PAGE_CACHE)
						.map((k) => caches.delete(k)),
				),
			)
			.then(() => self.clients.claim()),
	);
});

function isStaticAsset(url) {
	return (
		url.pathname.startsWith("/_astro/") ||
		url.pathname.startsWith("/img/") ||
		url.pathname.startsWith("/pio/") ||
		url.pathname.startsWith("/pwa/") ||
		url.pathname.startsWith("/pagefind/") ||
		/\.(?:css|js|mjs|woff2?|ttf|otf|png|jpe?g|webp|avif|gif|svg|ico)$/i.test(
			url.pathname,
		)
	);
}

self.addEventListener("fetch", (event) => {
	const { request } = event;
	if (request.method !== "GET") return;

	const url = new URL(request.url);
	if (url.origin !== self.location.origin) return;
	// 整页导航：网络优先（仅缓存 2xx 响应，避免把临时报错页写进离线缓存）
	if (request.mode === "navigate") {
		event.respondWith(
			(async () => {
				try {
					const fresh = await fetch(request);
					if (fresh && fresh.ok && fresh.type === "basic") {
						const cache = await caches.open(PAGE_CACHE);
						cache.put(request, fresh.clone());
					}
					return fresh;
				} catch (e) {
					const cached = await caches.match(request);
					if (cached) return cached;
					const home = await caches.match("/");
					if (home) return home;
					throw e;
				}
			})(),
		);
		return;
	}

	// 静态资源：带内容哈希的 /_astro/* 永不变更，纯缓存优先；其余静态资源缓存优先 + 后台更新
	if (isStaticAsset(url)) {
		const isImmutable = url.pathname.startsWith("/_astro/");
		event.respondWith(
			(async () => {
				const cached = await caches.match(request);
				if (cached && isImmutable) return cached;
				const network = fetch(request)
					.then(async (res) => {
						if (res && res.ok) {
							const cache = await caches.open(STATIC_CACHE);
							cache.put(request, res.clone());
						}
						return res;
					})
					.catch(() => null);
				return cached || (await network) || Response.error();
			})(),
		);
		return;
	}

	// 其他同源 GET（含 Swup 页面片段）：网络优先，缓存兜底
	event.respondWith(
		(async () => {
			try {
				const fresh = await fetch(request);
				if (fresh && fresh.ok && fresh.type === "basic") {
					const cache = await caches.open(PAGE_CACHE);
					cache.put(request, fresh.clone());
				}
				return fresh;
			} catch (e) {
				const cached = await caches.match(request);
				if (cached) return cached;
				throw e;
			}
		})(),
	);
});
