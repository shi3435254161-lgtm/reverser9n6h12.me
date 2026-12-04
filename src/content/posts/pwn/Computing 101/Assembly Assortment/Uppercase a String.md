---
title: "Uppercase a String：and 0xDF 转大写"
published: 2026-12-01T20:27:00+08:00
description: "0x20 是大小写位，用 0xDF 掩码把它清掉；配合循环遍历到 NUL，整串小写转大写。"
image: ""
tags: ["pwn.college"]
category: "Pwn"
draft: false
lang: ""
pinned: false
author: "9n6h12"
comment: true
series: "pwn.college Computing 101"
seriesOrder: 9
---

手搓，成就感满满，无需多言
就是这里0x20反码忘了咋转换了
其实就是从其不超过的位数(十六进制常把4位看成一组)的最高位开始，0变1，1变0

题面：
Lowercasing set the case bit with `or`. Uppercasing is the mirror image: you _clear_ that same bit.

`and` is the bit-clearing tool --- you used it to mask bits down to zero. A `0` in the mask forces the result bit off; a `1` lets the original bit through. So to clear just the `0x20` bit and keep everything else, the mask is `0x20` flipped: `0xDF`.

```
  0110 0001   ('a', 0x61)
& 1101 1111   (0xDF: keep every bit except 0x20)
---------
  0100 0001   ('A', 0x41)
```

```
and rax, 0xDF
```

That clears the case bit of one letter. This time, though, you'll do it to a whole string.

A string is a run of bytes in memory, one after another, ending in a `0` byte --- the NUL terminator --- that marks where it stops. To walk it you need a loop: the same `jmp`-back-to-the-top shape you practiced in [Writing Loops](https://pwn.college/computing-101/control-flow/loop-write).

So your loop is: look at the next byte; if it's the NUL (`0`), jump past the loop and you're done; otherwise clear its case bit, store the byte back, advance to the next one, and jump back to the top. The high-level of the loop would be:

```
loop:
  ...
  je done
  ...
  jmp loop
done:
  ...
  ...
  ret
```

Write a function that takes a pointer in `rdi` to a lowercase ASCII string and uppercases it _in place_, looping until the NUL. It returns nothing. Call it `str_upper` (it works on a whole string, not one character), and export it with `.global str_upper`.

Build it into a shared library and hand it to the grader:

```console
hacker@dojo:~$ as -o str_upper.o str_upper.s
hacker@dojo:~$ ld -shared -o str_upper.so str_upper.o
hacker@dojo:~$ /challenge/check str_upper.so
```
```
.intel_syntax noprefix
.global str_upper
str_upper:
    mov rsi,0
    next:
        and BYTE PTR [rdi+rsi],0xdf
        cmp BYTE PTR [rdi+rsi],0
        je done
        inc rsi
        jmp next
    done:
        mov rax,rdi
        ret

```