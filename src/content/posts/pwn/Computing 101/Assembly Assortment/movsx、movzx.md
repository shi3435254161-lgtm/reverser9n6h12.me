---
title: movsx、movzx
published: 2026-12-01T20:24:00+08:00
description: MOVSX 用符号位扩展填充高位，MOVZX 用 0 填充，区别在于源操作数是否为负数。
image: ""
tags:
  - pwn.college
category: Pwn
draft: false
lang: ""
pinned: false
author: 9n6h12
comment: true
series: pwn.college Computing 101
seriesOrder: 8
---

MOVSX与MOVZX格式
MOVSX 操作数A ，操作数B
MOVZX 操作数A ，操作数B
相同点：操作数B 空间必须小于 操作数A
1、格式与MOV基本相同
2、能完成小存储单元向大存储单元的数据传送 比如 movsx eax,bx  movzx ebx,ax     movsx eax,bx

MOVSX，MOVZX 与MOV指令区别：
  1、MOVSX，MOVZX的操作数B所占空间必须小于操作数A. 
  2、MOV指令是原值传送，不会改动。而MOVSX与MOVZX有可能会改动
MOVSX与MOVZX的区别：
 1、MOVSX将用操作数B的符号位扩展填充操作数A的余下空间，如果是负数则符号位为1，如果是正数则和MOVZX功能相同
 2、MOVZX将用0来扩展填充操作数A的余下空间。