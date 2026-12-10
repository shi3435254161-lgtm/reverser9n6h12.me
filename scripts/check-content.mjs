/**
 * 发布前内容自检：避免空文件 / 缺 frontmatter 的文章把 CI 构建打挂。
 * 用法：node scripts/check-content.mjs
 * 退出码：0 全部通过，1 有问题（并打印文件与原因）
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const ROOT = "src/content/posts";
const problems = [];
let total = 0;

function walk(dir) {
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			if (entry.name.startsWith(".") || entry.name === "_images") continue;
			walk(full);
			continue;
		}
		if (!/\.(md|mdx)$/i.test(entry.name)) continue;
		check(full);
	}
}

function check(file) {
	total++;
	const raw = fs.readFileSync(file, "utf8");
	const rel = path.relative(process.cwd(), file).replace(/\\/g, "/");

	if (!raw.trim()) {
		problems.push([rel, "文件是空的（0 字节或只有空白）"]);
		return;
	}
	if (!raw.startsWith("---")) {
		problems.push([rel, "缺少 frontmatter（文件必须以 --- 开头）"]);
		return;
	}

	let parsed;
	try {
		parsed = matter(raw);
	} catch (e) {
		problems.push([rel, `frontmatter 解析失败：${e.message}`]);
		return;
	}

	const data = parsed.data || {};
	if (!data.title || typeof data.title !== "string") {
		problems.push([rel, "缺少 title"]);
	}
	if (!data.published) {
		problems.push([rel, "缺少 published（写 2026-12-07 这种日期）"]);
	} else if (Number.isNaN(new Date(data.published).getTime())) {
		problems.push([rel, "published 不是合法日期"]);
	}
	// 空值陷阱：draft: 后面什么都不写 => null，会让 schema 校验失败
	for (const key of ["draft", "pinned", "comment"]) {
		if (key in data && data[key] === null) {
			problems.push([rel, `${key}: 是空的（写成 true 或 false）`]);
		}
	}

	// 常见事故：写了两个 --- 头，第二段被当成正文
	const bodyHead = (parsed.content || "").trimStart().slice(0, 40);
	if (/^---\s*\n(title|published)\s*:/m.test(bodyHead)) {
		problems.push([rel, "检测到重复的 frontmatter（文件里有第二个 --- 头）"]);
	}
}

if (!fs.existsSync(ROOT)) {
	console.error(`找不到 ${ROOT}`);
	process.exit(1);
}

walk(ROOT);

if (problems.length) {
	console.error(`\n内容自检未通过（${problems.length} 个文件有问题）：\n`);
	for (const [file, reason] of problems) {
		console.error(`  ✗ ${file}\n      ${reason}`);
	}
	console.error("\n修好再发布，否则 GitHub Actions 会在 build 阶段失败。\n");
	process.exit(1);
}

console.log(`✓ 内容自检通过：${total} 篇文章 frontmatter 正常`);
