---
title: "Divide and Remainder：用 div 拆数字"
published: 2026-12-01T20:39:00+08:00
description: "div 除的是 rdx:rax 拼成的 128 位，先清 rdx、除数必须放寄存器，商在 rax、余数在 rdx。"
image: ""
tags: ["pwn.college"]
category: "Pwn"
draft: false
lang: ""
pinned: false
author: "9n6h12"
comment: true
series: "pwn.college Computing 101"
seriesOrder: 13
---

看过题面之后，知道这个是数字转字符，跟之前的字符转数字的操作相反了
但是拿到这道题的时候，有点懵了，因为遇到了div这个指令，有点不同寻常，
- 它除的是 `rdx:rax`，不只是 `rax`，所以你必须先清空 `rdx`（`xor rdx, rdx`）——否则 `div` 会把残留的垃圾数据当成你数字的高位部分（可能直接崩掉）。
- 除数必须来自寄存器，不能是立即数，所以要把 10 加载到某个寄存器里（比如 `mov rcx, 10; div rcx`）。
- 你无法控制被除数：它永远是 `rdx:rax`。
然后又从题上知道传入的寄存器为rdi，然后后面进行赋值的时候还需要取其最低位
原因是：
**内存里一个字符只占 1 个字节，而寄存器是 8 个字节（64 位）**。
例如`al` 就是 `rax` 最低的那个字节。`mov [rsi], al` 只写 **1 个字节**，正好是一个字符的大小 —— 不多不少。
## 题面：
一个数字很简单。像 42 这样的两位数需要拆分成十位（4）和个位（2）——而拆分就是除法：42 / 10 = 4（商），42 % 10 = 2（余数）。

x86 用一条 `div` 就能同时给你两个结果，但 `div` 是一条很挑剔的指令，值得你仔细琢磨。`div rcx` 会把 `rdx:rax` 拼接成的 128 位值除以 `rcx`，商留在 `rax`，余数留在 `rdx`。由此推出三点：

- 它除的是 `rdx:rax`，不只是 `rax`，所以你必须先清空 `rdx`（`xor rdx, rdx`）——否则 `div` 会把残留的垃圾数据当成你数字的高位部分（可能直接崩掉）。
- 除数必须来自寄存器，不能是立即数，所以要把 10 加载到某个寄存器里（比如 `mov rcx, 10; div rcx`）。
- 你无法控制被除数：它永远是 `rdx:rax`。

`div` 执行完之后，`rax` 里是十位，`rdx` 里是个位。像 `itoa_digit` 那样把每个数字转成字符（加 `0x30`），然后把这两个字符存起来。

**任务：** 写 `itoa(value, buf)`，我们会从挑战程序里调用它。这个函数通过 `rdi` 接收一个值（10-99），通过 `rsi` 接收一个指向"输出"缓冲区的指针。用 `div` 拆分 `rdi` 中的数字，按上面的方式把两个数字转成字符，并把它们的字符写入那个缓冲区。然后返回写入的字符数（这里是 2）。记得写 `.global itoa`。

**写入字符。** 你的 `itoa_digit` 是把结果返回（在 `rax` 里），不用操心写缓冲区。现在要写了。你的字符实际是一个字节（8 位），而你存放它的寄存器是 64 位（8 字节）。你只要最后那个（"最低有效"）字节，可以通过部分寄存器别名直接访问：

| 寄存器 | 最低有效字节 |
| --- | ------ |

| 寄存器 | 最低有效字节 |
| --- | ------ |
| rax | al     |
| rbx | bl     |
| rcx | cl     |
| rdx | dl     |
| rsi | sil    |
| rdi | dil    |
| rbp | bpl    |
| rsp | spl    |
| r8  | r8b    |
| r9  | r9b    |
| r10 | r10b   |
| r11 | r11b   |
| r12 | r12b   |
| r13 | r13b   |
| r14 | r14b   |
| r15 | r15b   |

所以，如果你的字符在 `rax` 里，缓冲区由 `rsi` 指向，你需要写 `mov [rsi], al`。

这个有点绕，但小心操作，flag 就是你的奖励！

**调试：** 这一步确实容易出错。调试建议是在你的代码里加一个 `_start`，像这样：

asm

编辑

```
.global _start
_start:
    mov rdi, 42     # 你要传给函数的第一个参数
    push 0          # 压入八个 0 字节，清空即将作为输出缓冲区的地方
    mov rsi, rsp    # 输出缓冲区，作为 itoa 的第二个参数
    int3            # 可选！让 gdb 在这里断下来，不用手动设断点
    call itoa       # 走起

    mov rax, 60     # 干净地退出，做个有教养的人
    syscall
```

把它汇编链接成普通可执行文件（不要 `-shared`——这个版本有入口点），然后在 gdb 里加载：

bash

编辑

```
hacker@dojo:~$ as -o debug.o debug.s
hacker@dojo:~$ ld -o debug debug.o
hacker@dojo:~$ gdb ./debug
(gdb) run
```

执行会在你的 `int3` 处停下，从那里开始用你在"软件内省"那关学到的技巧单步执行，查看栈上的内存、寄存器等，直到一切正常！你也可以调试加载你 `.so` 的原生测试程序：

bash

编辑

```
hacker@dojo:~$ gdb --args /challenge/harness your-solve.so 42
(gdb) run
```

`/challenge/harness` 后面第一个参数是你的库，第二个是传给 `itoa` 的替身数字。
## script：
```asm
.intel_syntax noprefix
.global itoa

itoa:
    xor rdx,rdx
    mov rax,rdi
    mov rcx,10 
    div rcx
    add rax,0x30
    add rdx,0x30
    mov [rsi],al
    mov [rsi+1],dl
    mov rax,2
    ret

```