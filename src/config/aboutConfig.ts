/**
 * 关于页配置（自定义，非主题官方）
 * 改名/加条目只动这个文件，不用碰组件。
 *
 * 位置：src/config/aboutConfig.ts
 */

export interface AboutBadge {
	/** 图标名，去 https://icones.js.org 搜 material-symbols: 前缀 */
	icon: string;
	label: string;
}

export interface AboutProgressItem {
	/** 目标名称 */
	name: string;
	/** 进度 0-100 */
	progress: number;
	/** 进度条下面那行小字（可留空） */
	note?: string;
}

export interface AboutEquipGroup {
	/** 左边灰色小字 */
	cat: string;
	/** 右边内容，用 · 分隔 */
	items: string;
}

export interface AboutTimelineItem {
	/** 例如 2026-12 */
	date: string;
	title: string;
	icon?: string;
}

export interface AboutPersonalityTrait {
	leftCode: string;
	leftLabel: string;
	rightCode: string;
	rightLabel: string;
	/** 左侧倾向百分比（0-100） */
	pct: number;
}

export interface AboutPersonality {
	mbti: string;
	archetype: string;
	tagline: string;
	quote: string;
	keywords: string[];
	traits: AboutPersonalityTrait[];
	/** 认知功能栈，如 Ni → Fe → Ti → Se */
	stack?: string[];
	/** 九型人格，如 1w9 · 5 侧翼 */
	enneagram?: string;
	/** 大五人格一句话 */
	bigfive?: string;
	/** 四维倾向条的说明小字 */
	traitsNote?: string;
}

export interface AboutRadarAxis {
	label: string;
	value: number;
	note: string;
}

export interface AboutVibeItem {
	icon: string;
	label: string;
	value: string;
}

export const aboutConfig = {
	/** 头像下方的身份徽章，增删就是增删数组元素 */
	badges: [
		{ icon: "material-symbols:terminal", label: "CTF / 逆向" },
		{ icon: "material-symbols:android", label: "移动安全" },
		{ icon: "material-symbols:psychology", label: "AI" },
		{ icon: "material-symbols:school", label: "终身学习者" },
	] as AboutBadge[],

	/** 「正在攻克」：progress 0-100，note 是进度条下方小字 */
	progress: [
		{ name: "CET-6 速通", progress: 45, note: "12 月考试冲刺" },
		{ name: "pwn.college Computing 101", progress: 60, note: "14 / 23 关" },
		{ name: "安卓逆向 & 混淆对抗", progress: 30, note: "长期战线" },
	] as AboutProgressItem[],

	/** 「装备栏」：两列自动排，加一行就是加一个对象 */
	equip: [
		{ cat: "逆向三件套", items: "IDA · Ghidra · x64dbg" },
		{ cat: "移动端", items: "JADX · Frida · Objection" },
		{ cat: "调试利器", items: "gdb · gdb-multiarch" },
		{ cat: "脚本", items: "Python · Bash · JS" },
		{ cat: "CTF 平台", items: "pwn.college · HackTheBox" },
		{ cat: "写作", items: "Obsidian · Markdown" },
	] as AboutEquipGroup[],

	/** 「博客时间线」：从上往下就是页面顺序 */
	timeline: [
		{
			date: "2026-12",
			title: "博客换装 Firefly → 紫色主题 + 霞鹜文楷",
			icon: "material-symbols:palette",
		},
		{
			date: "2026-11",
			title: "系统性刷 pwn.college，开 Computing 101 系列",
			icon: "material-symbols:bug-report",
		},
		{
			date: "2026-10",
			title: "CET-4 通过 → 直接报名 CET-6 速通计划",
			icon: "material-symbols:school",
		},
		{
			date: "2026-09",
			title: "博客上线，开始沉淀逆向笔记",
			icon: "material-symbols:rocket-launch",
		},
	] as AboutTimelineItem[],

	/** 「博主视角 · 人格档案」：MBTI 倾向与自述标签 */
	personality: {
		mbti: "INFJ-T",
		archetype: "提倡者 · Ti 强化",
		tagline: "看人很准，对自己很狠",
		quote: "认识一个人会一直剖析到看懂为止。看懂之后只有两种结果：是同类就全情投入，不是就安静退开。",
		keywords: ["观察期很长", "道德底线硬", "操心型", "事后复盘"],
		traits: [
			{ leftCode: "I", leftLabel: "内向", rightCode: "E", rightLabel: "外向", pct: 76 },
			{ leftCode: "N", leftLabel: "直觉", rightCode: "S", rightLabel: "实感", pct: 84 },
			{ leftCode: "F", leftLabel: "情感", rightCode: "T", rightLabel: "理性", pct: 62 },
			{ leftCode: "J", leftLabel: "笃定", rightCode: "P", rightLabel: "随性", pct: 71 },
		],
		stack: ["Ni", "Fe", "Ti", "Se"],
		enneagram: "1w9 · 5 侧翼",
		bigfive: "低外向 · 高开放 · 高宜人 · 高内省",
		traitsNote: "自评倾向，不是测评分数",
	} as AboutPersonality,

	/** 「能力星图」：6 维 SVG 雷达图（0-100），按自评从高到低排列 */
	radar: [
		{ label: "AI", value: 72, note: "模型应用 · 提示工程" },
		{ label: "二进制 Pwn", value: 38, note: "gdb · pwn.college" },
		{ label: "移动安全", value: 34, note: "JADX · Frida" },
		{ label: "混淆对抗", value: 26, note: "控制流 · 反调试" },
		{ label: "静态逆向", value: 22, note: "IDA · Ghidra" },
		{ label: "工程脚本", value: 10, note: "Python · Bash · JS" },
	] as AboutRadarAxis[],

	/** 「当前切面」：近况与日常状态卡片 */
	vibe: [
		{ icon: "material-symbols:radar-rounded", label: "当前主线", value: "pwn.college & CET-6 冲刺" },
		{ icon: "material-symbols:memory-rounded", label: "研究焦点", value: "Android 逆向 / 系统提权 / AI 应用" },
		{ icon: "material-symbols:edit-note-rounded", label: "记录方式", value: "Obsidian 双链笔记 → Firefly 归档" },
		{ icon: "material-symbols:auto-awesome-rounded", label: "信条", value: "Slow is smooth, smooth is fast." },
	] as AboutVibeItem[],
};
