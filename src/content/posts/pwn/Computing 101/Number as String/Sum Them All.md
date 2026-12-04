---
title: "Sum Them All：从栈上取 argc 与 argv"
published: 2026-12-01T20:36:00+08:00
description: "进程启动时 [rsp] 是 argc，[rsp+8] 起是 argv 指针表；字符串本体在别处，要再解引用一次。"
image: ""
tags: ["pwn.college"]
category: "Pwn"
draft: false
lang: ""
pinned: false
author: "9n6h12"
comment: true
series: "pwn.college Computing 101"
seriesOrder: 12
---
这题真的是快把我难爆了，已经卡了很多天了，卡点是因为从写一个函数到写一个程序，需要搞懂程序在启动时所有的原理，包括进程启动时的栈，系统调用号的运用，调用函数时的栈操作等
先说好这道题教我学会的底层知识点：
## 进程启动时栈上有什么？

你的程序从 `_start` 被内核拉起来时，**栈顶已经放好了一份“启动信息”**，不是空的。内存长这样：

```
地址          内容
[rsp]        argc            ← 8字节整数：参数总个数
[rsp + 8]    argv[0] 的地址   ← 程序自己的名字，如 "./prog"
[rsp + 16]   argv[1] 的地址   ← 第一个用户参数
[rsp + 24]   argv[2] 的地址
...          (直到 NULL)
```

注意关键一点：**argv 表里存的不是字符串本身，而是“指向字符串的指针”**。每个表项 8 字节（一个 64 位地址）。字符串本体（比如 `"42"` 那几个字符）在内存别处，得再解引用一次才摸得到。

## 用一个具体例子过一遍

假设你运行 `./prog 42 -7`：

- `argc = 3`（`./prog`、`42`、`-7`，共三个）
- `[rsp+8]` → 指向 `"./prog"` 这串字符
- `[rsp+16]` → 指向 `"42"`
- `[rsp+24]` → 指向 `"-7"`
- `[rsp+32]` → `NULL`，表到此为止

所以为什么题目要求“`argv[1]` 到 `argv[argc-1]`”：`argv[0]` 是程序名，不是数字，要跳过；要处理的是 `argc-1` 个参数。

## 对应到汇编操作

```asm
mov r12, [rsp]        ; r12 = argc（读的是值本身）
lea rbx, [rsp+16]     ; rbx = argv[1] 表项的"地址"（注意 lea，取地址不取内容）
mov rdi, [rbx]        ; 解引用表项 → 拿到字符串 "42" 的指针，正好喂给 atoi
; call atoi ... add r13, rax
add rbx, 8            ; 跳到下一个表项（指针宽度 8 字节）
```

这条链就是主循环的心跳：**表项地址 → 解引用成字符串指针 → atoi → 累加 → 表项前移 8 字节**。

接着来看一下这道题的题面
The boss: put it all together.

Read the numbers from `argv`, convert each one with your `atoi`, add them into a total, turn that total back into text with your `itoa`, and `write` it to standard output. With no number arguments, print `0`.

- `argc` is at `[rsp]`; the 8-byte `argv` pointer entries begin at `[rsp + 8]`, and `[rsp + 16]` is the entry for `argv[1]`.
- Keep a register pointing to each table entry from `argv[1]` through `argv[argc - 1]`.
- Dereference that table entry to obtain the string pointer that `atoi` expects.
- Advance the register by 8 bytes after each number.

Remember, `atoi` is a function call, so any loop state you still need afterward must be preserved according to the [calling convention rules you practiced earlier](https://pwn.college/computing-101/control-flow/caller-saved-registers).

The numbers, or even the overall sum, might be negative, which is exactly why your `atoi` and `itoa` handle the sign. Then `itoa` the total into a scratch buffer (e.g., on the stack) and `write` that many bytes to file descriptor `1`.

Build and submit as before:

```console
hacker@dojo:~$ as -o prog.o prog.s
hacker@dojo:~$ ld -o prog prog.o
hacker@dojo:~$ /challenge/check prog
```

Sum them, convert the total, print it, and you're done!

---

**Debugging:** Don't forget about gdb! Insert `int3`, use `breakpoint` in gdb, `stepi` the instructions, and try to deeply understand failures if they occur so that you can fix it!

意思就是说现在给你一个数字argument(参数)写到你启动程序后面的位置了，让你将这个数字转化为字符串之后再转会来，这两个字符串数字互转的函数其实很好写，但是难的是主函数，不过，经历千辛万苦，最终还是给啃下来了
下面放代码
```asm
.intel_syntax noprefix
.global _start
_start:
    mov r15,rsp
    
    sub rsp,0x100
    mov r10,rsp

    mov r12,[r15]
    sub r12,1
    lea rbx,[r15+16]
    xor r13,r13
    xor r14,r14
    
    loopo:
        cmp r13,r12
        je d
        
        mov rdi,[rbx]
        push rsi
        push rcx
        push r8
        call atoi
        pop r8
        pop rcx
        pop rsi
        add r14,rax
        add rbx,8
        inc r13
        jmp loopo
    d:
        mov rdi,r14
        mov rsi,r10
        call itoa

        mov rdx,rax
        mov rsi,r10
        mov rdi,1
        mov rax,1
        syscall

        mov rax,60
        mov rdi,0
        syscall

        atoi:
            xor rcx,rcx
            xor rax,rax
            xor rsi,rsi
            cmp byte ptr [rdi],0x2d
            je m
            loop0:
                cmp byte ptr [rdi+rsi],0
                je check
                call atoi_digit
                imul rax,10
                add rax,r8
                inc rsi
                jmp loop0
            atoi_digit:
                movzx r8,byte ptr [rdi+rsi]
                sub r8,0x30
                ret
            m:
                mov rcx,1
                inc rsi
                jmp loop0
            check:
                cmp rcx,1
                je nee
                ret
            nee:
                imul rax,-1
                ret
        itoa:
            xor r11,r11
            xor rcx,rcx
            xor r8,r8
            xor r9,r9
            mov rcx,10
            mov rax,rdi
            cmp rax,0
            je z
            jl q
        loop1:
            xor rdx,rdx
            cmp rax,0
            je chec
            div rcx
            push rdx
            inc r8
            jmp loop1
        chec:
            cmp r11,1
            je n
            loop2:
                cmp r9,r8
                je done
                pop rdx
                add rdx,0x30
                mov byte ptr [rsi+r9],dl
                inc r9
                jmp loop2
        done:
            mov rax,r8
            ret
        z:
            mov rdx,0x30
            mov [rsi],dl
            mov rax,1
            ret
        n:
            mov byte ptr [rsi],0x2d
            inc r9
            inc r8
            jmp loop2
        q:
            mov r11,1
            imul rax,-1
            jmp loop1

```


```shell
ubuntu@numbers-as-strings~sum-them-all:~$ cd nts
ubuntu@numbers-as-strings~sum-them-all:~/nts$ as -o 12.o 12.s
ubuntu@numbers-as-strings~sum-them-all:~/nts$ ld -o 12 12.o
ubuntu@numbers-as-strings~sum-them-all:~/nts$ /challenge/check 12

Let's run your program on some lists of numbers and read the total it prints...
hacker@numbers-as-strings~sum-them-all:/home/hacker/nts$ /tmp/your-program [num0 ...]

  ok: [] -> printed b'0'
  ok: [0] -> printed b'0'
  ok: [42] -> printed b'42'
  ok: [-42] -> printed b'-42'
  ok: [3, -5, 10] -> printed b'8'
  ok: [100, -200, 50] -> printed b'-50'
  ok: [1000000, -1000000] -> printed b'0'
  ok: [-673123] -> printed b'-673123'
  ok: [-728330, 482109, 182952] -> printed b'-63269'
  ok: [-277266, 80757, 97205] -> printed b'-99304'
  ok: [-393264] -> printed b'-393264'
  ok: [577016, 565971] -> printed b'1142987'
Every total printed correctly!

Here is your flag!
pwn.college{IY1F_4WXq3zra_DVKQeXPkBBHsa.01M5kDNywiM5gDN3EzW}

ubuntu@numbers-as-strings~sum-them-all:~/nts$ ^C
ubuntu@numbers-as-strings~sum-them-all:~/nts$ 

```