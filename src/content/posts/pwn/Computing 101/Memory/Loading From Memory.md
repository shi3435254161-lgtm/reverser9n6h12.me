---
title: "Loading From Memory：从内存地址取值"
published: 2026-12-01T20:09:00+08:00
description: "把地址 133700 里存的秘密数字读进 rdi，当作退出码交差。"
image: ""
tags: ["pwn.college"]
category: "Pwn"
draft: false
lang: ""
pinned: false
author: "9n6h12"
comment: true
series: "pwn.college Computing 101"
seriesOrder: 3
---

这一关要求练习访问内存里存的数据
题目要求是：
来实践！我在内存地址 `133700` 存了个秘密数字：

text

  地址    │ 内容
+────────────────────+
│ 133700  │ ???      │
+────────────────────+

你必须取出这个秘密数字，用它当程序的退出码。为此，你得把它读进 `rdi`，回想一下，`rdi` 的值是 `exit` 的第一个参数，用作退出码。祝好运！

注意：解这个挑战，要汇编并链接你的代码，然后把可执行二进制传给 `/challenge/check`

那么就有：
```asm

ubuntu@memory~loading-from-memory:~$ as -o win.o win.s
ubuntu@memory~loading-from-memory:~$ ld -o win win.o
/nix/store/7fpa17hpgqqs084lk08j0mwmc5xpbyf4-binutils-2.46/bin/ld.bfd: warning: cannot find entry symbol _start; defaulting to 0000000000401000
ubuntu@memory~loading-from-memory:~$ /challenge/check win

Checking the assembly code...
... YES! Great job!

Let's check what your exit code is! It should be our secret value
stored at memory address 133700 (value 169) to succeed!

hacker@memory~loading-from-memory:/home/hacker$ win
hacker@memory~loading-from-memory:/home/hacker$ echo $?
169
hacker@memory~loading-from-memory:/home/hacker$

Neat! Your program passed the tests! Great job!

Here is your flag!
pwn.college{QfpybDhcGrZ2yliLSc7WtFORyFZ.QX0ITO1wiM5gDN3EzW}

```
其中win.s:
```asm
.intel_syntax noprefix
mov rdi,[133700]
mov rax,60
syscall
```
