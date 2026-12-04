---
title: "进程启动时的栈：argc 与 argv"
published: 2026-12-01T20:45:00+08:00
description: "[rsp] 是 argc，[rsp+8] 是 argv[0]，[rsp+16] 是 argv[1]，每个条目都是 8 字节指针。"
image: ""
tags: ["pwn.college"]
category: "Pwn"
draft: false
lang: ""
pinned: false
author: "9n6h12"
comment: true
---

- `[rsp]` = `argc`
- `[rsp + 8]` = `argv[0]`程序自己的名字(指针条目)
- `[rsp + 16]` = `argv[1]`第一个数字，是argv的条目