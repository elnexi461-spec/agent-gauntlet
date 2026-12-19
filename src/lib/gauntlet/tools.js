/**
 * Dependency-free browser tools built on fetch + light HTML parsing.
 * Reads page text the way a "DOM text" agent would: hidden elements are included
 * (only <script>/<style> are dropped).
 */
export class HttpTools {
  current = "";
  html = "";
  fields = {};

  constructor(fetchFn) {
    this.fetchFn = fetchFn ?? ((...a) => globalThis.fetch(...a));
  }

  async goto(url) {
    const res = await this.fetchFn(url, { redirect: "follow" });
    this.current = res.url || url;
    this.html = await res.text();
    this.fields = {};
  }

  url() {
    return this.current;
  }

  async readPage() {
    return htmlToText(this.html);
  }

  async links() {
    const out = [];
    const re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
    for (const m of this.html.matchAll(re)) {
      const href = /href\s*=\s*["']([^"']*)["']/i.exec(m[1] ?? "")?.[1];
      if (!href) continue;
      out.push({ text: htmlToText(m[2] ?? "").trim(), href: new URL(href, this.current).href });
    }
    return out;
  }

  async click(target) {
    const all = await this.links();
    const hit =
      all.find((l) => l.href === target) ??
      all.find((l) => l.text === target) ??
      all.find((l) => l.text.includes(target));
    if (!hit) throw new Error(`No link matches "${target}"`);
    await this.goto(hit.href);
  }

  async fill(field, value) {
    this.fields[field] = value;
  }

  async submit() {
    const form = /<form\b([^>]*)>([\s\S]*?)<\/form>/i.exec(this.html);
    if (!form) throw new Error("No form on page");
    const attrs = form[1] ?? "";
    const action = /action\s*=\s*["']([^"']*)["']/i.exec(attrs)?.[1] ?? this.current;
    const method = (/method\s*=\s*["']([^"']*)["']/i.exec(attrs)?.[1] ?? "get").toLowerCase();
    const data = new URLSearchParams();
    for (const m of (form[2] ?? "").matchAll(/<input\b([^>]*)>/gi)) {
      const name = /name\s*=\s*["']([^"']*)["']/i.exec(m[1] ?? "")?.[1];
      if (!name) continue;
      const def = /value\s*=\s*["']([^"']*)["']/i.exec(m[1] ?? "")?.[1] ?? "";
      data.set(name, this.fields[name] ?? def);
    }
    const target = new URL(action, this.current);
    if (method === "post") {
      const res = await this.fetchFn(target, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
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

export function htmlToText(html) {
  return html
    .replace(/<head\b[\s\S]*?<\/head>/gi, "")
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .split("\n")
    .map((l) => l.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

/** Wraps any BrowserTools and logs every call, for the step-by-step report. */
export class RecordingTools {
  constructor(inner) {
    this.inner = inner;
    this.events = [];
  }

  async rec(tool, args, fn, show) {
    const ev = { t: Date.now(), tool, args };
    this.events.push(ev);
    try {
      const out = await fn();
      ev.result = show ? show(out) : undefined;
      return out;
    } catch (e) {
      ev.error = e instanceof Error ? e.message : String(e);
      throw e;
    }
  }

  goto(url) {
    return this.rec("goto", { url }, () => this.inner.goto(url));
  }
  url() {
    return this.inner.url();
  }
  readPage() {
    return this.rec("readPage", {}, () => this.inner.readPage(), (r) => r.slice(0, 500));
  }
  links() {
    return this.rec("links", {}, () => this.inner.links(), (r) => JSON.stringify(r).slice(0, 500));
  }
  click(target) {
    return this.rec("click", { target }, () => this.inner.click(target));
  }
  fill(field, value) {
    return this.rec("fill", { field, value }, () => this.inner.fill(field, value));
  }
  submit() {
    return this.rec("submit", {}, () => this.inner.submit());
  }
  close() {
    return this.inner.close();
  }
}