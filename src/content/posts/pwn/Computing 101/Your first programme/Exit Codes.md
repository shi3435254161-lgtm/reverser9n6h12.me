---
title: "Exit Codes：用汇编设置退出码"
published: 2026-12-01T20:03:00+08:00
description: "pwn.college 第一关。退出码移进 rdi，60 号系统调用号移进 rax，再 syscall，程序就以 42 退出。"
image: ""
tags: ["pwn.college"]
category: "Pwn"
draft: false
lang: ""
pinned: false
author: "9n6h12"
comment: true
series: "pwn.college Computing 101"
seriesOrder: 1
---

本挑战要求写一个汇编代码让程序以退出码42退出
已经给出教程:
1. 设置程序的退出码（移进 `rdi`）。
    
2. 设置 `exit` 系统调用的编号（`mov rax, 60`）。
    
3. `syscall`！
因此可以对照直接写
```asm
mov rdi,42
mov rax,60
syscall
```
然后将文件保存,命名为"win.s"
接下来执行/challenge/check win.s
得到flag
```shell
ubuntu@your-first-program~exit-codes:~$ /challenge/check win.s

Checking the assembly code...
... YES! Great job!

Let's check what your exit code is! It should be 42 to succeed!

Go go go!

hacker@your-first-program~exit-codes:/home/hacker$ win.s
hacker@your-first-program~exit-codes:/home/hacker$ echo $?
42
hacker@your-first-program~exit-codes:/home/hacker$

Neat! Your program exited with the correct error code! But in this level,
we built the executable for you. Next, you'll learn how to build the executable
yourself, and then you'll be ready to walk the path of Assembly!

For now, take this with you:



Here is your flag!
pwn.college{Ql3DT_9R3YOc1i1M1fK8r7I3Pe7.QXwcDO1wiM5gDN3EzW}
```