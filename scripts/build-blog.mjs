#!/usr/bin/env node
/**
 * Build LeinXbit's blog.
 * Reads Markdown posts from content/posts, converts them to HTML,
 * and injects the result into the single-file index.html.
 */
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');
const POSTS_DIR = path.join(ROOT, 'content', 'posts');
const ENTRY = path.join(ROOT, 'index.html');

const escapeHtml = (value = '') =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

function slugifyHeading(text, index) {
  const plain = text
    .replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
  return `${plain || 'section'}-${index}`;
}

function smartJoin(lines) {
  return lines.reduce((acc, line) => {
    if (!acc) return line;
    const cjk = /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]$/;
    const nextCjk = /^[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/;
    return acc + (cjk.test(acc) || nextCjk.test(line) ? '' : ' ') + line;
  }, '');
}

function renderInline(raw) {
  const codes = [];
  let text = String(raw).replace(/`([^`\n]+)`/g, (_, code) => {
    codes.push(`<code>${escapeHtml(code)}</code>`);
    return `\uE000${codes.length - 1}\uE001`;
  });

  text = escapeHtml(text);

  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const external = /^https?:\/\//i.test(href);
    const target = external ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${href}"${target}>${label}</a>`;
  });
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/(^|[\s（(])\*([^*\n]+)\*(?=$|[\s，。；：、！？）),.!?])/g, '$1<em>$2</em>');
  text = text.replace(/~~([^~]+)~~/g, '<del>$1</del>');

  return text.replace(/\uE000(\d+)\uE001/g, (_, i) => codes[Number(i)]);
}

function renderBlocks(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  let headingIndex = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Fenced code block
    const fence = line.match(/^```([\w-]*)\s*$/);
    if (fence) {
      const lang = fence[1] || 'text';
      const code = [];
      i += 1;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1;
      const label = lang === 'text' ? 'TEXT' : lang.toUpperCase();
      out.push(
        `<div class="code-block" data-lang="${escapeHtml(label)}"><div class="code-block__bar"><span>${escapeHtml(label)}</span><button type="button" class="code-copy" data-copy-code>复制代码</button></div><pre><code>${escapeHtml(code.join('\n'))}</code></pre></div>`
      );
      continue;
    }

    // Heading
    const heading = line.match(/^(#{2,4})\s+(.*?)\s*#*\s*$/);
    if (heading) {
      const level = heading[1].length;
      const inner = renderInline(heading[2]);
      const id = slugifyHeading(heading[2], ++headingIndex);
      out.push(`<h${level} id="${id}">${inner}</h${level}>`);
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^---+\s*$/.test(line)) {
      out.push('<hr>');
      i += 1;
      continue;
    }

    // Blockquote
    if (/^>\s?/.test(line)) {
      const quote = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quote.push(lines[i].replace(/^>\s?/, ''));
        i += 1;
      }
      out.push(`<blockquote>${renderBlocks(quote.join('\n'))}</blockquote>`);
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s+/, ''));
        i += 1;
      }
      out.push(`<ul>${items.map((item) => `<li>${renderInline(item)}</li>`).join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      out.push(`<ol>${items.map((item) => `<li>${renderInline(item)}</li>`).join('')}</ol>`);
      continue;
    }

    // Paragraph
    const paragraph = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^```/.test(lines[i]) &&
      !/^#{2,4}\s+/.test(lines[i]) &&
      !/^>\s?/.test(lines[i]) &&
      !/^[-*]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i]) &&
      !/^---+\s*$/.test(lines[i])
    ) {
      paragraph.push(lines[i].trim());
      i += 1;
    }
    if (!paragraph.length) {
      paragraph.push(line.trim());
      i += 1;
    }
    out.push(`<p>${renderInline(smartJoin(paragraph))}</p>`);
  }

  return out.join('\n');
}

function parseFrontmatter(source) {
  const normalized = source.replace(/\r\n/g, '\n').replace(/^\uFEFF/, '');
  if (!normalized.startsWith('---\n')) {
    return { meta: {}, body: normalized.trim() };
  }
  const end = normalized.indexOf('\n---', 4);
  if (end === -1) return { meta: {}, body: normalized.trim() };

  const metaText = normalized.slice(4, end);
  const body = normalized.slice(end + 4).replace(/^\n+/, '').trim();
  const meta = {};

  for (const rawLine of metaText.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const sep = line.indexOf(':');
    if (sep === -1) continue;
    const key = line.slice(0, sep).trim();
    let value = line.slice(sep + 1).trim();
    if (value.startsWith('[') && value.endsWith(']')) {
      value = value
        .slice(1, -1)
        .split(',')
        .map((item) => item.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    } else if (value === 'true') {
      value = true;
    } else if (value === 'false') {
      value = false;
    } else {
      value = value.replace(/^["']|["']$/g, '');
    }
    meta[key] = value;
  }

  return { meta, body };
}

function countWords(markdown) {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`~\-\[\]()!]/g, ' ');
  const cjk = (plain.match(/[\u4e00-\u9fff]/g) || []).length;
  const latin = (plain.match(/[A-Za-z0-9]+(?:['-][A-Za-z0-9]+)*/g) || []).length;
  return { cjk, latin, total: cjk + latin };
}

async function build() {
  const files = (await readdir(POSTS_DIR).catch(() => []))
    .filter((name) => name.endsWith('.md'))
    .sort();

  if (!files.length) {
    throw new Error('No Markdown posts found in content/posts');
  }

  const posts = [];
  for (const file of files) {
    const raw = await readFile(path.join(POSTS_DIR, file), 'utf8');
    const { meta, body } = parseFrontmatter(raw);
    const words = countWords(body);
    const readTime = Math.max(3, Math.ceil(words.cjk / 300 + words.latin / 180));

    if (!meta.title || !meta.slug) {
      throw new Error(`${file}: frontmatter must include title and slug`);
    }

    posts.push({
      slug: String(meta.slug),
      title: String(meta.title),
      date: String(meta.date || file.slice(0, 10)),
      category: String(meta.category || '未分类'),
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      excerpt: String(meta.excerpt || ''),
      cover: String(meta.cover || 'ink'),
      featured: Boolean(meta.featured),
      readTime,
      words: words.total,
      source: `content/posts/${file}`,
      html: renderBlocks(body)
    });
  }

  posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

  const entry = await readFile(ENTRY, 'utf8');
  const openTag = '<script id="seed-posts" type="application/json">';
  const start = entry.indexOf(openTag);
  const end = start === -1 ? -1 : entry.indexOf('</script>', start + openTag.length);
  if (start === -1 || end === -1) {
    throw new Error('index.html is missing the seed-posts JSON script block');
  }

  const json = JSON.stringify(posts).replace(/</g, '\\u003c');
  const next = entry.slice(0, start + openTag.length) + '\n' + json + '\n' + entry.slice(end);
  await writeFile(ENTRY, next, 'utf8');
  await writeFile(
    path.join(ROOT, 'content', 'posts.json'),
    JSON.stringify(posts.map(({ html, ...meta }) => meta), null, 2) + '\n',
    'utf8'
  );

  console.log(`Built ${posts.length} posts -> index.html`);
  for (const post of posts) {
    console.log(`  ${post.featured ? '★' : '·'} ${post.date}  ${post.title}  [${post.readTime} min]`);
  }
}

build().catch((error) => {
  console.error(`Build failed: ${error.message}`);
  process.exit(1);
});
