---
title: "Integer to String：手写 itoa"
published: 2026-12-01T20:42:00+08:00
description: "循环取余压栈、再逆序弹出写入缓冲区，注意 count 与空值边界，否则 harness 直接 -11 崩掉。"
image: ""
tags: ["pwn.college"]
category: "Pwn"
draft: false
lang: ""
pinned: false
author: "9n6h12"
comment: true
series: "pwn.college Computing 101"
seriesOrder: 14
---

这道题也是比较唬人的哈，主要是这个得处理循环，我的代码到最后一直 显示这个
```shell
Let's hand your itoa numbers of every length and check the
text it writes...
hacker@numbers-as-strings~integer-to-string:/home/hacker/nts$ /challenge/harness /tmp/your-program.so <value>

[harness] loading shared library /tmp/your-program.so ...
[harness] resolving `itoa` symbol ...
[harness] calling itoa(0, buf) --- your code writes the digits to buf and returns the count
[harness] itoa returned 1; buf = "0"
  ok: itoa(1) wrote b'1'
  ok: itoa(7) wrote b'7'
  ok: itoa(9) wrote b'9'
That's not right:

The harness exited abnormally (status -11) on value 10.

Harness stderr:
[harness] loading shared library /tmp/your-program.so ...
[harness] resolving `itoa` symbol ...
[harness] calling itoa(10, buf) --- your code writes the
digits to buf and returns the count
```
归结到底是循环处理错了，直接奉上我的解法吧
## script：
```asm
.intel_syntax noprefix
.global itoa
itoa:
    xor r9,r9
    xor r8,r8
    mov rax,rdi
    cmp rax,0
    je z
    loop:
        xor rdx,rdx
        cmp rax,0
        je g
        mov rcx,10
        div rcx
        push rdx
        inc r8
        jmp loop
    z:
    
        mov rdx,0
        add rdx,0x30
        mov [rsi],dl
        mov rax,1
        ret
    g:
        loop1:
            cmp r9,r8
            je done  
            pop rdx
            add rdx,0x30
            mov [rsi+r9],dl
            inc r9
            jmp loop1  ;我的出错点在于这里忘写导致至取出了一次，后面循环没有了
        done:
            mov rax,r8
            ret


```
## 题面：
现在支持任意长度了。还是上一关那个"除以 10"的步骤，只是重复执行：每一次 `div` 剥掉最低位（余数），同时缩小数字（商），一直做到商变成 0 为止——需要几次就几次。

文本

编辑

```
123:  123 % 10 = 3,  123 / 10 = 12
       12 % 10 = 2,   12 / 10 = 1
        1 % 10 = 1,    1 / 10 = 0   (停)
```

但注意这里的坑：数字是**倒着**出来的——先是个位（3、2、1），跟你书写的方式（1、2、3）正好相反。所以你不能边算边往缓冲区里追加。常见的两种修法：把每个数字先存起来，再倒序写出（**栈**干这事最合适——算出来就 `push`，写的时候 `pop`，LIFO 帮你免费反转）；或者从缓冲区尾部往前写136。

0 还是你上一关处理过的那个特殊情况：对它来说循环一次都不会跑，所以你自己写一个普通的 `"0"`。

**任务：** 为任意非负值写 `itoa(value, buf)`（值在 `rdi`，缓冲区在 `rsi`）：把它的十进制数字写入缓冲区，并在 `rax` 中返回你写了多少个字符。记得写 `.global itoa`。

像之前一样构建并提交：

bash

编辑

```
hacker@dojo:~$ as -o your-solve.o your-solve.s
hacker@dojo:~$ ld -shared -o your-solve.so your-solve.o
hacker@dojo:~$ /challenge/check your-solve.so
```

反转数字，返回长度。