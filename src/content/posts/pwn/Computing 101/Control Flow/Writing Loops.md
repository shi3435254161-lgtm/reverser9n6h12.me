---
title: "Writing Loops：手写循环求字符串长度"
published: 2026-12-01T20:12:00+08:00
description: "从 argv[1] 逐字节遍历到 NUL，累加计数，再以长度作为退出码。"
image: ""
tags: ["pwn.college"]
category: "Pwn"
draft: false
lang: ""
pinned: false
author: "9n6h12"
comment: true
series: "pwn.college Computing 101"
seriesOrder: 4
---

记一次自己手写的汇编来实现返回字符串的长度
## 题目：
In the previous challenge, you recognized a loop in a program someone else wrote. Now you will write one yourself.

A loop needs three pieces of state: where the current work is, how much progress has been made, and a test that decides when the loop is finished. For a string, the natural finish line is the null terminator: the `0` byte after the last character. Each trip through the loop checks the current byte, advances to the next byte, updates the count, and jumps back to repeat.

Write a program that computes the length of `argv[1]` and exits with that length as its exit code. Your program must inspect the string one byte at a time and use a backward jump to repeat the loop.

For example, if the argument is `pwn`, your program should exit with code `3`. If the argument is empty, it should exit with code `0`.

Submit it to `/challenge/check`, and get the flag!

## Script
```asm
.intel_syntax noprefix
mov rdi,[rsp+16]
mov rdx,0
lea rsi,[rdi]
loop:
cmp BYTE PTR [rsi],0
je success
inc rsi
inc rdx
jmp loop

success:
    mov rdi,rdx
    mov rax,60
    syscall

```
感觉手写x86汇编还挺好玩的