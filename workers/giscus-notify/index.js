// 评论通知 Worker：GitHub webhook(discussion) → QQ / 微信 / 邮件
// 部署见同目录 README.md。环境变量：
//   GITHUB_WEBHOOK_SECRET  与 GitHub webhook 里填的一致
//   QMSG_KEY               （可选）Qmsg酱 key，推送到 QQ
//   QMSG_QQ                （可选）接收通知的 QQ 号
//   SERVERCHAN_KEY         （可选）Server酱 key，推送到微信
//   RESEND_API_KEY         （可选）Resend key
//   NOTIFY_EMAIL           （可选）收件邮箱
//   SITE_NAME              站点名，默认 OVERTHINKER

export default {
	async fetch(request, env) {
		if (request.method !== "POST") {
			return new Response("method not allowed", { status: 405 });
		}

		const body = await request.text();

		// 校验 GitHub 签名（必须配置 secret，否则拒绝）
		if (!(await verifySignature(request, body, env.GITHUB_WEBHOOK_SECRET))) {
			return new Response("invalid signature", { status: 401 });
		}

		const event = request.headers.get("x-github-event");
		let payload;
		try {
			payload = JSON.parse(body);
		} catch {
			return new Response("bad json", { status: 400 });
		}

		// 只处理新讨论 / 新评论
		const action = payload.action;
		if (event !== "discussion" && event !== "discussion_comment") {
			return new Response("ignored event", { status: 200 });
		}
		if (!["created", "edited"].includes(action)) {
			return new Response("ignored action", { status: 200 });
		}
		if (action === "edited") return new Response("skip edit", { status: 200 });

		const isComment = event === "discussion_comment";
		const discussion = payload.discussion || {};
		const comment = payload.comment || {};
		const author = (comment.user || discussion.user || {}).login || "unknown";
		const title = discussion.title || "(无标题)";
		const url = isComment ? comment.html_url : discussion.html_url;
		const text = (isComment ? comment.body : discussion.body) || "";
		const site = env.SITE_NAME || "OVERTHINKER";

		const line = isComment
			? `💬 ${site} 新评论\n${author} 在《${title}》下留言：\n${truncate(text, 180)}\n${url}`
			: `📝 ${site} 新讨论\n${author}：${title}\n${truncate(text, 180)}\n${url}`;

		const jobs = [];
		if (env.QMSG_KEY && env.QMSG_QQ) jobs.push(sendQmsg(env, line));
		if (env.SERVERCHAN_KEY) jobs.push(sendServerChan(env, title, line));
		if (env.RESEND_API_KEY && env.NOTIFY_EMAIL)
			jobs.push(sendEmail(env, title, line));

		if (!jobs.length) {
			return new Response("no channel configured", { status: 500 });
		}

		const results = await Promise.allSettled(jobs);
		const failed = results.filter((r) => r.status === "rejected").length;
		return new Response(`ok, failed=${failed}`, { status: 200 });
	},
};

function truncate(s, n) {
	const t = String(s).replace(/\s+/g, " ").trim();
	return t.length > n ? t.slice(0, n) + "…" : t;
}

async function verifySignature(request, body, secret) {
	if (!secret) return false;
	const sig = request.headers.get("x-hub-signature-256");
	if (!sig) return false;
	const enc = new TextEncoder();
	const key = await crypto.subtle.importKey(
		"raw",
		enc.encode(secret),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["sign"],
	);
	const mac = await crypto.subtle.sign("HMAC", key, enc.encode(body));
	const hex = [...new Uint8Array(mac)]
		.map((b) => b.toString(16).padStart(2, "0"))
		.join("");
	return timingSafeEqual(sig.replace("sha256=", ""), hex);
}

function timingSafeEqual(a, b) {
	if (a.length !== b.length) return false;
	let out = 0;
	for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
	return out === 0;
}

async function sendQmsg(env, text) {
	const res = await fetch(
		`https://qmsg.zendee.cn/send/${encodeURIComponent(env.QMSG_KEY)}`,
		{
			method: "POST",
			headers: { "content-type": "application/x-www-form-urlencoded" },
			body: new URLSearchParams({ msg: text, qq: env.QMSG_QQ }),
		},
	);
	if (!res.ok) throw new Error(`qmsg ${res.status}`);
}

async function sendServerChan(env, title, text) {
	const res = await fetch(
		`https://sctapi.ftqq.com/${encodeURIComponent(env.SERVERCHAN_KEY)}.send`,
		{
			method: "POST",
			headers: { "content-type": "application/x-www-form-urlencoded" },
			body: new URLSearchParams({ title, desp: text }),
		},
	);
	if (!res.ok) throw new Error(`serverchan ${res.status}`);
}

async function sendEmail(env, title, text) {
	const res = await fetch("https://api.resend.com/emails", {
		method: "POST",
		headers: {
			authorization: `Bearer ${env.RESEND_API_KEY}`,
			"content-type": "application/json",
		},
		body: JSON.stringify({
			from: "notify@resend.dev",
			to: env.NOTIFY_EMAIL,
			subject: `[博客] ${title}`,
			text,
		}),
	});
	if (!res.ok) throw new Error(`resend ${res.status}`);
}
