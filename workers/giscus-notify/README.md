# 评论通知 Worker（可选）

把 GitHub Discussions 的新评论/新讨论推送到 QQ、微信或邮箱。

## 部署（3 分钟）

```bash
cd workers/giscus-notify
npx wrangler deploy index.js --name giscus-notify
```

然后在 Cloudflare Dashboard → Workers → `giscus-notify` → Settings → Variables 添加：

| 变量 | 必填 | 说明 |
|---|---|---|
| `GITHUB_WEBHOOK_SECRET` | ✅ | 自定义一串随机字符 |
| `QMSG_KEY` | 二选一 | [Qmsg酱](https://qmsg.zendee.cn) 的 key（推到 QQ） |
| `QMSG_QQ` | 配合 QMSG_KEY | 接收通知的 QQ 号 |
| `SERVERCHAN_KEY` | 二选一 | [Server酱](https://sct.ftqq.com) 的 SendKey（推到微信） |
| `RESEND_API_KEY` + `NOTIFY_EMAIL` | 可选 | Resend 发邮件 |
| `SITE_NAME` | 可选 | 默认 `OVERTHINKER` |

## 接 GitHub webhook

仓库 → Settings → Webhooks → Add webhook：

- **Payload URL**：`https://giscus-notify.<你的子域>.workers.dev`
- **Content type**：`application/json`
- **Secret**：与 `GITHUB_WEBHOOK_SECRET` 一致
- **Events**：勾选 `Discussions` 和 `Discussion comments`

保存后点 "Redeliver" 测试一次，QQ/微信应立刻收到消息。
