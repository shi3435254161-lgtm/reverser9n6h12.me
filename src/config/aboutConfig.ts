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

export const aboutConfig = {
	/** 头像下方的身份徽章，增删就是增删数组元素 */
	badges: [
		{ icon: "material-symbols:terminal", label: "CTF / 逆向" },
		{ icon: "material-symbols:android", label: "移动安全" },
		{ icon: "material-symbols:psychology", label: "AI 安全" },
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
};
