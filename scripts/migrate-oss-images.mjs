// 一次性迁移脚本：把正文里直连 OSS 的图片下载 → 转 WebP → 落 public/img/posts/
// 然后把 markdown 里的原始 URL 重写为本地路径，避免外链图床拖慢首屏。
// 用法：node scripts/migrate-oss-images.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const URLS_FILE = process.argv[2] || "/tmp/oss_urls.txt";
const OUT_DIR = "public/img/posts";
const POSTS_DIR = "src/content/posts";
const MAX_W = 1600;
const QUALITY = 82;

fs.mkdirSync(OUT_DIR, { recursive: true });

const urls = fs
	.readFileSync(URLS_FILE, "utf-8")
	.split("\n")
	.map((s) => s.trim())
	.filter(Boolean);

async function download(url) {
	const res = await fetch(url, { redirect: "follow" });
	if (!res.ok) throw new Error(`HTTP ${res.status}`);
	return Buffer.from(await res.arrayBuffer());
}

const mapping = new Map();

for (const url of urls) {
	try {
		const base = path.basename(new URL(url).pathname).replace(/\.[^.]+$/, "");
		const outName = `${base}.webp`;
		const outPath = path.join(OUT_DIR, outName);
		const buf = await download(url);
		const meta = await sharp(buf).metadata();
		let img = sharp(buf);
		if (meta.width && meta.width > MAX_W) {
			img = img.resize({ width: MAX_W, withoutEnlargement: true });
		}
		const webp = await img.webp({ quality: QUALITY }).toBuffer();
		fs.writeFileSync(outPath, webp);
		mapping.set(url, `/img/posts/${outName}`);
		console.log(
			`✔ ${base}: ${(buf.length / 1024).toFixed(0)}KB → ${(webp.length / 1024).toFixed(0)}KB`,
		);
	} catch (e) {
		console.log(`✘ ${url}: ${e.message}`);
	}
}

// 重写 markdown
function walk(dir) {
	const out = [];
	for (const f of fs.readdirSync(dir)) {
		const p = path.join(dir, f);
		const st = fs.statSync(p);
		if (st.isDirectory()) out.push(...walk(p));
		else if (/\.mdx?$/.test(p)) out.push(p);
	}
	return out;
}

let changed = 0;
for (const file of walk(POSTS_DIR)) {
	let content = fs.readFileSync(file, "utf-8");
	let next = content;
	for (const [url, local] of mapping) {
		if (next.includes(url)) next = next.split(url).join(local);
	}
	if (next !== content) {
		fs.writeFileSync(file, next);
		changed++;
		console.log(`↻ ${file}`);
	}
}

console.log(`\nDone. migrated=${mapping.size} files_rewritten=${changed}`);
