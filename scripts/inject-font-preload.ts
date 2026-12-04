// 构建后脚本：为霞鹜文楷子集 woff2 注入 <link rel=preload>。
// 必须在 subset-fonts.ts 之后运行（那时 HTML 里已经是带内容哈希的 woff2 路径）。
// 幂等：已注入过的页面跳过；只预加载 400 字重（正文首屏用），500 交给常规加载。
import fs from "node:fs/promises";
import path from "node:path";
import { glob } from "glob";
import { resolveSiteRoot } from "./site-root";

const siteRoot = resolveSiteRoot();

const FONT_FACE_RE =
	/@font-face\s*\{\s*font-family:\s*"LXGW WenKai Lite";[^}]*?src:\s*url\("([^"]+\.woff2)"\)[^}]*?font-weight:\s*400/;

async function main() {
	const htmlFiles = await glob(`${siteRoot}/**/*.html`);
	let injected = 0;

	for (const file of htmlFiles) {
		const html = await fs.readFile(file, "utf-8");
		if (html.includes('data-font-preload="lxgw"')) continue;

		const m = html.match(FONT_FACE_RE);
		if (!m) continue;

		const url = m[1];
		const tag = `<link rel="preload" href="${url}" as="font" type="font/woff2" crossorigin data-font-preload="lxgw">`;
		const next = html.replace("</head>", `${tag}</head>`);
		await fs.writeFile(file, next);
		injected++;
	}

	console.log(
		`🔤 Font preload: injected ${injected} page(s)${injected === 0 ? " (already done or no subset found)" : ""}`,
	);
}

main().catch((e) => {
	console.error("font-preload failed:", e);
	process.exit(1);
});
