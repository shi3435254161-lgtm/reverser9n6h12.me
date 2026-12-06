/**
 * remark-mark — Obsidian 风格高亮语法 (`==text==`) 插件
 *
 * 将非代码/公式区域内的 `==内容==` 转换为 HTML `<mark>内容</mark>`，
 * 支持单文本节点内高亮以及跨越加粗/斜体/行内代码等行内节点的组合高亮，
 * 同时避开 `===` 与前后带空格的比较运算符（如 `a == b`）。
 */

const SKIPPED_NODE_TYPES = new Set([
	"code",
	"inlineCode",
	"math",
	"inlineMath",
	"html",
	"yaml",
	"toml",
	"definition",
	"mark",
]);

const INLINE_WRAPPER_TYPES = new Set([
	"strong",
	"emphasis",
	"delete",
	"link",
]);

function isEqualRun(str, index) {
	return str[index] === "=" && str[index + 1] === "=" && str[index - 1] !== "=" && str[index + 2] !== "=";
}

function isEscaped(str, index) {
	let backslashes = 0;
	for (let i = index - 1; i >= 0 && str[i] === "\\"; i--) {
		backslashes++;
	}
	return backslashes % 2 === 1;
}

function isWhitespace(ch) {
	return ch === undefined || /\s/.test(ch);
}

function makeMarkNode(children) {
	return {
		type: "mark",
		data: { hName: "mark" },
		children,
	};
}

/**
 * 在单个 text 节点内拆出完整的 `==...==` 高亮片段。
 * 若未闭合，返回原节点或 null。
 */
function splitInlineMarksInText(value) {
	if (!value.includes("==")) return null;

	const out = [];
	let cursor = 0;
	let i = 0;
	let changed = false;

	while (i < value.length - 1) {
		if (!isEqualRun(value, i) || isEscaped(value, i)) {
			i++;
			continue;
		}
		// 开标记：紧跟非空白字符（且不能跨行）
		const nextChar = value[i + 2];
		if (isWhitespace(nextChar)) {
			i += 2;
			continue;
		}

		// 往后找同一行内匹配的闭标记
		let closeIndex = -1;
		for (let j = i + 2; j < value.length - 1; j++) {
			if (value[j] === "\n") break;
			if (isEqualRun(value, j) && !isEscaped(value, j) && !isWhitespace(value[j - 1])) {
				closeIndex = j;
				break;
			}
		}

		if (closeIndex === -1) {
			i += 2;
			continue;
		}

		if (i > cursor) {
			out.push({ type: "text", value: value.slice(cursor, i) });
		}
		out.push(makeMarkNode([{ type: "text", value: value.slice(i + 2, closeIndex) }]));
		changed = true;
		cursor = closeIndex + 2;
		i = cursor;
	}

	if (!changed) return null;
	if (cursor < value.length) {
		out.push({ type: "text", value: value.slice(cursor) });
	}
	return out;
}

/**
 * 找一个 text 节点中作为跨节点开标记的 `==` 位置（后面紧邻文本末尾，或后接非空白直至末尾）。
 */
function findCrossOpenIndex(value, hasNextInline) {
	for (let i = 0; i < value.length - 1; i++) {
		if (!isEqualRun(value, i) || isEscaped(value, i)) continue;
		const rest = value.slice(i + 2);
		if (rest.includes("\n")) continue;
		// 要么后面紧跟非空白字符，要么 `==` 就在该 text 末尾且紧接下一个行内节点
		if (rest.length > 0 ? !isWhitespace(rest[0]) : hasNextInline) {
			return i;
		}
	}
	return -1;
}

/**
 * 找一个 text 节点中作为跨节点闭标记的 `==` 位置（在节点开头，或前面紧邻非空白字符）。
 */
function findCrossCloseIndex(value, hasPrevInline) {
	for (let i = 0; i < value.length - 1; i++) {
		if (!isEqualRun(value, i) || isEscaped(value, i)) continue;
		const prefix = value.slice(0, i);
		if (prefix.includes("\n")) return -1;
		if (prefix.length > 0 ? !isWhitespace(prefix[prefix.length - 1]) : hasPrevInline) {
			return i;
		}
	}
	return -1;
}

function isInlineBoundaryNode(node) {
	return Boolean(node) && (node.type === "inlineCode" || INLINE_WRAPPER_TYPES.has(node.type));
}

function pairCrossNodeMarks(children) {
	let i = 0;
	while (i < children.length) {
		const node = children[i];
		if (node.type !== "text" || !node.value.includes("==")) {
			i++;
			continue;
		}

		const openIdx = findCrossOpenIndex(node.value, isInlineBoundaryNode(children[i + 1]));
		if (openIdx === -1) {
			i++;
			continue;
		}

		// 查找匹配的后续闭标记 text 节点（不跨硬换行 break）
		let closeChildIdx = -1;
		let closeOffset = -1;
		for (let j = i + 1; j < children.length; j++) {
			const candidate = children[j];
			if (candidate.type === "break") break;
			if (candidate.type === "text" && candidate.value.includes("==")) {
				const idx = findCrossCloseIndex(candidate.value, isInlineBoundaryNode(children[j - 1]));
				if (idx !== -1) {
					closeChildIdx = j;
					closeOffset = idx;
					break;
				}
			}
		}

		if (closeChildIdx === -1) {
			i++;
			continue;
		}

		const openNode = children[i];
		const closeNode = children[closeChildIdx];

		const beforeText = openNode.value.slice(0, openIdx);
		const openInnerText = openNode.value.slice(openIdx + 2);
		const closeInnerText = closeNode.value.slice(0, closeOffset);
		const afterText = closeNode.value.slice(closeOffset + 2);

		const markChildren = [];
		if (openInnerText) markChildren.push({ type: "text", value: openInnerText });
		for (let k = i + 1; k < closeChildIdx; k++) {
			markChildren.push(children[k]);
		}
		if (closeInnerText) markChildren.push({ type: "text", value: closeInnerText });

		const replacement = [];
		if (beforeText) replacement.push({ type: "text", value: beforeText });
		if (markChildren.length > 0) replacement.push(makeMarkNode(markChildren));
		if (afterText) replacement.push({ type: "text", value: afterText });

		children.splice(i, closeChildIdx - i + 1, ...replacement);
		// 从替换尾部之后继续扫描，避免死循环
		i += beforeText ? 2 : 1;
	}
}

function transformNode(node) {
	if (!node || SKIPPED_NODE_TYPES.has(node.type) || !Array.isArray(node.children)) {
		return;
	}

	for (let i = 0; i < node.children.length; i++) {
		const child = node.children[i];
		if (child.type === "text") {
			const replaced = splitInlineMarksInText(child.value);
			if (replaced) {
				node.children.splice(i, 1, ...replaced);
				i += replaced.length - 1;
			}
			continue;
		}
		transformNode(child);
	}

	// 同层内有多个子节点时，再处理跨行内节点的 `==...==`
	if (node.children.length >= 2) {
		pairCrossNodeMarks(node.children);
	}
}

export function remarkMark() {
	return (tree) => {
		transformNode(tree);
	};
}
