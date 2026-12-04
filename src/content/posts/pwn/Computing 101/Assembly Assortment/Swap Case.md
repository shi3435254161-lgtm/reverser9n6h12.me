---
title: "Swap Case：xor 0x20 翻转大小写"
published: 2026-12-01T20:30:00+08:00
description: "or 只会变小写、and 只会变大写，只有 xor 0x20 是真正的翻转。原地遍历到 NUL 即可。"
image: ""
tags: ["pwn.college"]
category: "Pwn"
draft: false
lang: ""
pinned: false
author: "9n6h12"
comment: true
series: "pwn.college Computing 101"
seriesOrder: 10
---

题面：`or` always sets the case bit (forcing lowercase); `and` always clears it (forcing uppercase). Neither one _swaps_ case: each only pushes a letter one direction.

To flip a bit --- on to off, off to on --- you need `xor`. Since `xor` sets a bit exactly when its two inputs _differ_, XORing a bit with `1` inverts it, and XORing with `0` leaves it alone. So XORing a letter with `0x20` flips its case bit either way: uppercase becomes lowercase, and lowercase becomes uppercase.

```
  0110 0001   ('a', 0x61)        0100 0001   ('A', 0x41)
^ 0010 0000   (flip 0x20)      ^ 0010 0000   (flip 0x20)
---------                      ---------
  0100 0001   ('A', 0x41)        0110 0001   ('a', 0x61)
```

That trick works _because every byte here is a letter_. The `0x20` bit only means "case" for letters; flip it on a space or a digit and you get a different, wrong character. The strings you're handed are all `A`-`Z` and `a`-`z`, so a blind toggle of every byte is safe --- no need to check.

Walk the string the same way as before --- load a byte, flip its case bit, store it back, advance, and repeat until the NUL.

Write a function that takes a pointer in `rdi` to a mixed-case ASCII string and swaps the case of every letter _in place_, looping until the NUL. It returns nothing. Call it `str_swapcase`, and export it with `.global str_swapcase`.

Build it into a shared library and hand it to the grader:

```console
hacker@dojo:~$ as -o str_swapcase.o str_swapcase.s
hacker@dojo:~$ ld -shared -o str_swapcase.so str_swapcase.o
hacker@dojo:~$ /challenge/check str_swapcase.so
```
奉上代码
```asm
.intel_syntax noprefix
.global str_swapcase
str_swapcase:
    mov rsi,0
    xorr:
        cmp BYTE PTR [rdi+rsi],0
        je done
        xor BYTE PTR [rdi+rsi],0x20
        inc rsi
        jmp xorr
    done:
        ret

```
与上一题相比，xor前要进行对比
而and的话是不会将比特位1变成0的因此可以先and再cmp
而or的话也是只能先cmp再or，具体自己操作一遍便知(实质就是and不可能把1变成0，而xor和or就会)