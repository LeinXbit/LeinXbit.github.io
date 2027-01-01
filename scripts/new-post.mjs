#!/usr/bin/env node
/**
 * Create a new Markdown post and rebuild the blog.
 * Usage: node scripts/new-post.mjs "文章标题" [slug]
 */
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');
const title = process.argv[2];

if (!title) {
  console.error('Usage: node scripts/new-post.mjs "文章标题" [slug]');
  process.exit(1);
}

const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const slug =
  (process.argv[3] || title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `post-${Date.now().toString(36)}`;

const filename = `${date}-${slug}.md`;
const target = path.join(ROOT, 'content', 'posts', filename);
const template = `---
title: ${title}
slug: ${slug}
date: ${date}
category: 技术手记
tags: [随笔]
excerpt: 用一句话概括这篇文章。
cover: ink
featured: false
---

从这里开始写正文。

## 第一个小标题

把想清楚的事情写下来。
`;

await writeFile(target, template, { encoding: 'utf8', flag: 'wx' });
console.log(`Created ${target}`);

const child = spawn(process.execPath, [path.join(ROOT, 'scripts', 'build-blog.mjs')], {
  stdio: 'inherit',
  cwd: ROOT
});
child.on('exit', (code) => process.exit(code ?? 0));
