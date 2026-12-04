---
title: "Building Executables：手搓可执行文件"
published: 2026-12-01T20:06:00+08:00
description: "不用 gcc，直接用 as 汇编、ld 链接，把 .s 文件变成 CPU 真正能跑的 ELF。"
image: ""
tags: ["pwn.college"]
category: "Pwn"
draft: false
lang: ""
pinned: false
author: "9n6h12"
comment: true
series: "pwn.college Computing 101"
seriesOrder: 2
---

本关要求手动把程序构建成CPU真正能运行的可执行文件

其步骤分为:
1. 把汇编写进文件（通常用 `.S` 或 `.s` 后缀，例子用 `program.s`）。
    
2. 用 `as` 命令把汇编文件汇编成目标文件。
    
3. 用 `ld` 命令把一个或多个可执行目标文件链接成最终可执行二进制！
跟着其步骤来：
```asm
ubuntu@your-first-program~building-executables:~$ cat win.s
mov rdi,42
mov rax,60
syscallubuntu@your-first-program~building-executables:~$ cat win.s
.intel_syntax noprefix
mov rdi,42
mov rax,60
syscall
ubuntu@your-first-program~building-executables:~$ as -o win.o win.s
ubuntu@your-first-program~building-executables:~$ ls
COLLEGE    PWN        a             errors.log    leap          outfile        rm         x.sh
Desktop    Pictures   a.sh          file_a        message       program.s      solve.sh
Documents  Public     asdf          file_b        myfifo        pwn            some_file
Downloads  THE        b.sh          file_c        myflag        pwn_directory  the-flag
Music      Templates  college       flag_checker  not-the-flag  pwn_out        win.o
PLANT      Videos     college_file  instructions  note.txt      read_me        win.s
ubuntu@your-first-program~building-executables:~$ ld -o win win.o
/nix/store/7fpa17hpgqqs084lk08j0mwmc5xpbyf4-binutils-2.46/bin/ld.bfd: warning: cannot find entry symbol _start; defaulting to 0000000000401000
ubuntu@your-first-program~building-executables:~$ ls
COLLEGE    PWN        a             errors.log    leap          outfile        rm         win.s
Desktop    Pictures   a.sh          file_a        message       program.s      solve.sh   x.sh
Documents  Public     asdf          file_b        myfifo        pwn            some_file
Downloads  THE        b.sh          file_c        myflag        pwn_directory  the-flag
Music      Templates  college       flag_checker  not-the-flag  pwn_out        win
PLANT      Videos     college_file  instructions  note.txt      read_me        win.o
ubuntu@your-first-program~building-executables:~$ ./win
ubuntu@your-first-program~building-executables:~$ echo $?
42
ubuntu@your-first-program~building-executables:~$ /challenge/check win

Checking the assembly code...
... YES! Great job!

Let's check what your exit code is! It should be 42 to succeed!

Go go go!

hacker@your-first-program~building-executables:/home/hacker$ win
hacker@your-first-program~building-executables:/home/hacker$ echo $?
42
hacker@your-first-program~building-executables:/home/hacker$

Neat! Your program exited with the correct error code! But what
if it hadn't? Next, we'll learn about some simple debugging.
For now, take this with you:



Here is your flag!
pwn.college{QQtt9y3C3gp84DO1j5NaL0iRl9Q.0FM3IDMxwiM5gDN3EzW}
```



这里我们可能注意到ld 打印了关于入口符号_start的警告,_ start符号本质是给ld的提示: ELF执行时从程序哪里开始。警告说，没指定_start时，执行从代码开头开始。这时我们完全没问题！
想消掉警告，我们可以在代码里指定_start符号:
```asm
hacker@dojo:~$ cat program.s
.intel_syntax noprefix
.global _start
_start:
mov rdi, 42
mov rax, 60
syscall
hacker@dojo:~$ as -o program.o program.s
hacker@dojo:~$ ld -o program program.o
hacker@dojo:~$ ./program
hacker@dojo:~$ echo $?
42
hacker@dojo:~$
```