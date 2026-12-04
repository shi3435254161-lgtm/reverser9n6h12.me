---
title: "x86-64 汇编：open、read、write"
published: 2026-12-01T20:48:00+08:00
description: "三个系统调用的寄存器约定与调用号：rax 放调用号，rdi/rsi/rdx 放参数，返回负 errno 即失败。"
image: ""
tags: ["pwn.college"]
category: "Pwn"
draft: false
lang: ""
pinned: false
author: "9n6h12"
comment: true
---

# x86-64 Linux 汇编：open / read / write 笔记

## 寄存器约定

| 寄存器       | 用途                |
| --------- | ----------------- |
| `rax`     | 系统调用号             |
| `rdi`     | 参数 1              |
| `rsi`     | 参数 2              |
| `rdx`     | 参数 3              |
| `syscall` | 触发调用              |
| `rax`（返回） | 成功=返回值，失败=负 errno |

---

## read（调用号 0）

`ssize_t read(int fd, void *buf, size_t count)`

| 寄存器 | 含义 |
|--------|------|
| `rax` | `0` |
| `rdi` | fd |
| `rsi` | buf 地址 |
| `rdx` | 读多少字节 |

返回：实际字节数（0=EOF，负=错误）

```asm
mov rax, 0
mov rdi, 0          ; stdin
mov rsi, buf
mov rdx, 100
syscall
```

---

## write（调用号 1）

`ssize_t write(int fd, const void *buf, size_t count)`

| 寄存器   | 含义     |
| ----- | ------ |
| `rax` | `1`    |
| `rdi` | fd     |
| `rsi` | buf 地址 |
| `rdx` | 写多少字节  |

返回：实际字节数（负=错误）

```asm
mov rax, 1
mov rdi, 1          ; stdout
mov rsi, msg
mov rdx, 13
syscall
```

---

## open（调用号 2）

`int open(const char *path, int flags, mode_t mode)`

| 寄存器 | 含义 |
|--------|------|
| `rax` | `2` |
| `rdi` | 路径字符串地址 |
| `rsi` | flags |
| `rdx` | mode（仅带 `O_CREAT` 时用） |

返回：新 fd（负=错误）

```asm
mov rax, 2
lea rdi, [filename]
mov rsi, 0x241      ; O_WRONLY|O_CREAT|O_TRUNC
mov rdx, 0644
syscall
```

### flags 数值

| flag | 八进制 | 含义 |
|------|--------|------|
| `O_RDONLY` | `0` | 只读 |
| `O_WRONLY` | `01` | 只写 |
| `O_RDWR` | `02` | 读写 |
| `O_CREAT` | `0100` | 不存在则创建 |
| `O_EXCL` | `0200` | 配合 CREAT，已存在则失败 |
| `O_TRUNC` | `01000` | 清空 |
| `O_APPEND` | `02000` | 追加 |

前三个互斥选一，其余按位或组合。  
例：`O_WRONLY|O_CREAT|O_TRUNC` = `01101` = `0x241`

---

## 其他常用调用号

| 调用 | 号 |
|------|----|
| `read` | 0 |
| `write` | 1 |
| `open` | 2 |
| `close` | 3 |
| `exit` | 60 |

---

## 完整示例

```asm
section .data
    filename db "demo.txt", 0
    msg      db "hello", 10
    msglen   equ $ - msg

section .bss
    buf resb 64

section .text
    global _start
_start:
    ; open
    mov rax, 2
    lea rdi, [filename]
    mov rsi, 0x241
    mov rdx, 0644
    syscall
    mov r12, rax

    ; write
    mov rax, 1
    mov rdi, r12
    lea rsi, [msg]
    mov rdx, msglen
    syscall

    ; close
    mov rax, 3
    mov rdi, r12
    syscall

    ; open (O_RDONLY)
    mov rax, 2
    lea rdi, [filename]
    mov rsi, 0
    syscall
    mov r12, rax

    ; read
    mov rax, 0
    mov rdi, r12
    lea rsi, [buf]
    mov rdx, 64
    syscall
    mov r13, rax

    ; write 到 stdout
    mov rax, 1
    mov rdi, 1
    lea rsi, [buf]
    mov rdx, r13
    syscall

    ; exit(0)
    mov rax, 60
    xor rdi, rdi
    syscall
```

---

## 要点

1. 顺序：`rax`=号，`rdi/rsi/rdx`=参数 1/2/3
2. `fd` 表示：**这次读写要操作哪个已打开的文件/资源**
3. 返回值都在 `rax`，失败是**负 errno**（不是 -1）
4. `open` 的 `mode` 仅 `O_CREAT` 时生效
5. i386 架构下号码不同（read=3, write=4, open=5）