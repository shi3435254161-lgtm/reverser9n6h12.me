---
title: "Saving Caller-Saved Registers：保存调用者寄存器"
published: 2026-12-01T20:15:00+08:00
description: "调用 clobber_function 前后压栈、弹栈，保住 rax 到 r11 的值，再让 flag_function 拿到正确参数。"
image: ""
tags: ["pwn.college"]
category: "Pwn"
draft: false
lang: ""
pinned: false
author: "9n6h12"
comment: true
series: "pwn.college Computing 101"
seriesOrder: 5
---

这一关主要是讲这个调用者保存期和被调用者保存寄存器的概念以及操作
- **调用者保存寄存器**：你调用的任何函数都可以随意覆盖。如果你有值存在里面、调用后还要用，那保存和恢复就是你这个调用者的责任。通常做法是调用前压栈，调用后弹栈。x86-64 上这些是 `rax`（被调用者会把返回值移进去，从而覆盖它）、`rcx`、`rdx`、`rsi`、`rdi`、`r8`、`r9`、`r10`、`r11`。
    
- **被调用者保存寄存器**：你调用的函数必须不去动它们。准确说，被调用者可以碰，但必须恢复原状。x86-64 上这些是 `rbx`、`rbp`、`r12`、`r13`、`r14`、`r15`。
然后这一关的操作其实就是在调用clobber_function(会破坏所有寄存器的状态，因而导致flag_function接受错误的数据)之前需要把寄存器们保存一下原来的状态，然后调用clobber_function之后再进行一下还原，最后调用flag_funciton让其接受正确的数值以此来拿到flag
## script:
```asm
.intel_syntax noprefix
.global solve
solve:
    push rax
    push rcx
    push rdx
    push rsi
    push rdi
    push r8
    push r9
    push r10
    push r11

    call rdi
    pop r11
    pop r10
    pop r9
    pop r8
    pop rdi
    pop rsi
    pop rdx
    pop rcx
    pop rax
    
    call rsi
    mov rax,60
    mov rdi,0
    syscall

    
```
