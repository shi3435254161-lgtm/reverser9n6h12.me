---
title: "Using Your Own Frame：用栈帧做字符计数"
published: 2026-12-01T20:21:00+08:00
description: "三段循环：清空 256 字节栈帧、把输入字节限制在 0~255、统计命中数。这题搓了将近一天。"
image: ""
tags: ["pwn.college"]
category: "Pwn"
draft: false
lang: ""
pinned: false
author: "9n6h12"
comment: true
series: "pwn.college Computing 101"
seriesOrder: 7
---

![image.png](../../../_images/20261118211915386.webp)
你应该不敢相信这道题我搓了将近一天
主要是一开始没思绪，然后后面可能才理解其实就是这么个步骤：
loop1：向栈里申请空位,并把旧数据都清理
loop2：去缓冲区里把输入的字节拿出并限制在0~255范围(原因：只向栈申请了256个字节占位)，接着去遍历拿到的字符，然后每一个都记录一下
loop3：遍历栈上的字节，如果有访问到记录的字节，那么就给rax自增，返回值为最终记录的个数

```asm
.intel_syntax noprefix
.global solve
solve:
    sub rsp,256
    xor rcx,rcx
    loop1:
        cmp rcx,256
        je a
        mov BYTE PTR [rsp+rcx],0
        inc rcx
        jmp loop1
    a: 
        xor rdx,rdx
    loop2:
        cmp rdx,rsi 
        je b
        movzx rax, BYTE PTR [rdi+rdx]
        mov BYTE PTR [rsp+rax],1
        inc rdx
        jmp loop2
    b:
        xor r9,r9
        xor rax,rax
    loop3:
        cmp r9,256
        je done
        cmp BYTE PTR [rsp+r9],1
        je c
    k:
        inc r9
        jmp loop3
    c:
        inc rax
        jmp k
    done:
        add rsp,256
        ret

```
题面：In the last level, you reserved a stack frame, cleared it, restored `rsp`, and returned safely. Now you'll put that frame to work.

Count how many _distinct_ byte values appear in a buffer. The natural way is to keep a table with one slot per possible byte value: 256 slots, indexed by the byte value itself. Start with the same 256-byte stack frame you built before and clear it to zero. Then, when you see byte value `b`, write `1` into slot `b`. After you have scanned the buffer, count how many table slots are marked.

Write a function called `solve` that takes a pointer to a buffer in `rdi` and a length in `rsi`, and returns, in `rax`, the number of distinct byte values among those `rsi` bytes. You might find the instruction `mov byte ptr [rsp+rcx], 1` useful for marking a given value (stored in `rcx`) as "present" in your scratch table (based at `rsp`).

Build it into a shared library and hand it to the grader:

```console
hacker@dojo:~$ as -o solve.o solve.s
hacker@dojo:~$ ld -shared -o solve.so solve.o
hacker@dojo:~$ /challenge/check solve.so
```

---

**HINT:** You'll need three loops in this level, one after the other: one to clear the scratch table, one to mark each value you see, and one to count the marked slots afterwards.

For debugging a submitted function inside a shared library, refer back to [Writing From a Shared Library](https://pwn.college/computing-101/control-flow/callee-write).