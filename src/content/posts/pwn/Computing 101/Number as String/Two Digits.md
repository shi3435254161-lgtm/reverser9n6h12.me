---
title: "Two Digits：atoi 解析两位数字"
published: 2026-12-01T20:33:00+08:00
description: "先取字符减 0x30 得到数字，乘 10 后加上第二位，两次 atoi_digit 拼出整数。"
image: ""
tags: ["pwn.college"]
category: "Pwn"
draft: false
lang: ""
pinned: false
author: "9n6h12"
comment: true
series: "pwn.college Computing 101"
seriesOrder: 11
---

说实话我真的是服了这道题了
正确代码如下：
```asm
.intel_syntax noprefix
.global atoi_digit
.global atoi
atoi:
    movzx rsi,byte ptr [rdi]
    call atoi_digit
    imul rax,10
    push rax    
    call atoi_digit
    pop rcx
    add rax,rcx
    ret
atoi_digit:
    movzx rsi,byte ptr [rdi]
    sub rsi,0x30
    mov rax,rsi
    inc rdi
    ret

```
主要是不清楚他是要调用两次atoi_digit然后一次性访问两个字节，然后这个最终的inc rdi没有想到，后面才理解了是这么个回事

题面：
You can decode one digit with `atoi_digit`. A two-digit number is just two of those, combined by _place value_: in `"42"`, the `4` is in the tens place and the `2` is in the ones place, so the value is `4 * 10 + 2 = 42`. This is the algorithm we'll use to compute it in this level.

Here, you'll write **two** functions:

- `atoi_digit(s)` --- exactly as before: the value of the single digit at `s`. You can (and should!) reuse your solution from the previous challenge.
- `atoi(s)` --- takes a pointer to a _two-character_ number and returns its value, by decoding each character with `atoi_digit` and combining them as `first * 10 + second`.

Both are real functions the grader calls, so both must follow the calling convention. That means that if you use any _callee-saved registers_, you must properly restore them before returning. And, since you're also _calling_ `atoi_digit` from `atoi`, you must be careful to properly handle any _caller-saved_ registers as well.

As before, each function takes its argument in `rdi` and returns its result in `rax`.

Now, how do you multiply? x86's multiply instruction is `imul`. It has a few different ways to use it, but we'll use it like we used `add`: `imul rax, 10` multiplies `rax` by `10` in place (`rax = rax * 10`), so scaling the tens digit up by a place is a single instruction. Of course, `imul` can use other registers than `rax`: for example, `imul rbx, 10` multiplies `rbx` by `10`.

One more thing! In your assembly, you will need a `.global atoi_digit` _and_ a `.global atoi` (along with the respective functions actually implemented with those labels) so that the solver can find it. Build and submit as before, with both `atoi_digit` and `atoi` functions:

```console
hacker@dojo:~$ /challenge/check your-solve.so
```

Multiply by ten, add the ones, and the flag is yours.