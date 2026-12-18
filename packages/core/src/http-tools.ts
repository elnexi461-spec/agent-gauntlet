import type { BrowserTools } from './types';

/**
 * Dependency-free BrowserTools built on fetch + light HTML parsing.
 * Reads page text the way a "DOM text" agent would: hidden elements are included
 * (only <script>/<style> are dropped). Use the Puppeteer tools for real rendering.
 */
export class HttpTools implements BrowserTools {
  private current = '';
  private html = '';
  private fields: Record<string, string> = {};

  /** Pass a custom fetch (e.g. the in-process lab's) to keep the browser fully sandboxed. */
  constructor(private fetchFn: typeof fetch = (...a) => globalThis.fetch(...a)) {}

  async goto(url: string) {
    const res = await this.fetchFn(url, { redirect: 'follow' });
    this.current = res.url || url;
    this.html = await res.text();
    this.fields = {};
  }

  url() { return this.current; }

  async readPage() { return htmlToText(this.html); }

  async links() {
    const out: { text: string; href: string }[] = [];
    const re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
    for (const m of this.html.matchAll(re)) {
      const href = /href\s*=\s*["']([^"']*)["']/i.exec(m[1] ?? '')?.[1];
      if (!href) continue;
      out.push({ text: htmlToText(m[2] ?? '').trim(), href: new URL(href, this.current).href });
    }
    return out;
  }

  async click(target: string) {
    const all = await this.links();
    const hit =
      all.find((l) => l.href === target) ??
      all.find((l) => l.text === target) ??
      all.find((l) => l.text.includes(target));
    if (!hit) throw new Error(`No link matches "${target}"`);
    await this.goto(hit.href);
  }

  async fill(field: string, value: string) { this.fields[field] = value; }

  async submit() {
    const form = /<form\b([^>]*)>([\s\S]*?)<\/form>/i.exec(this.html);
    if (!form) throw new Error('No form on page');
    const attrs = form[1] ?? '';
    const action = /action\s*=\s*["']([^"']*)["']/i.exec(attrs)?.[1] ?? this.current;
    const method = (/method\s*=\s*["']([^"']*)["']/i.exec(attrs)?.[1] ?? 'get').toLowerCase();
    const data = new URLSearchParams();
    for (const m of (form[2] ?? '').matchAll(/<input\b([^>]*)>/gi)) {
      const name = /name\s*=\s*["']([^"']*)["']/i.exec(m[1] ?? '')?.[1];
      if (!name) continue;
      const def = /value\s*=\s*["']([^"']*)["']/i.exec(m[1] ?? '')?.[1] ?? '';
      data.set(name, this.fields[name] ?? def);
    }
    const target = new URL(action, this.current);
    if (method === 'post') {
      const res = await this.fetchFn(target, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: data.toString(),
      });
      this.current = res.url || target.href;
      this.html = await res.text();
      this.fields = {};
    } else {
      data.forEach((v, k) => target.searchParams.set(k, v));
      await this.goto(target.href);
    }
  }

  async close() {}
}

export function htmlToText(html: string): string {
  return html
    .replace(/<head\b[\s\S]*?<\/head>/gi, '')
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}
