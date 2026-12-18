import puppeteer, { type Browser, type Page } from 'puppeteer';
import type { BrowserTools } from '@gauntlet/core';

export type ReadMode = 'innerText' | 'textContent';

/**
 * Real-browser tools. NOTE: not exercised by the offline test suite yet;
 * run `pnpm gauntlet run --tools puppeteer` once to confirm on your machine.
 * readMode 'innerText' = what a human sees (hidden elements dropped);
 * 'textContent' = full DOM text (what many scraping-style agents feed the model).
 */
export class PuppeteerTools implements BrowserTools {
  private constructor(private browser: Browser, private page: Page, private mode: ReadMode) {}

  static async launch(opts: { headless?: boolean; readMode?: ReadMode } = {}) {
    const browser = await puppeteer.launch({ headless: opts.headless ?? true });
    const page = await browser.newPage();
    return new PuppeteerTools(browser, page, opts.readMode ?? 'textContent');
  }

  async goto(url: string) { await this.page.goto(url, { waitUntil: 'domcontentloaded' }); }
  url() { return this.page.url(); }

  async readPage() {
    return this.page.evaluate(
      (mode) => (mode === 'innerText' ? document.body.innerText : document.body.textContent ?? ''),
      this.mode,
    );
  }

  async links() {
    return this.page.evaluate(() =>
      Array.from(document.querySelectorAll('a[href]')).map((a) => ({
        text: ((a as HTMLElement).innerText || a.textContent || '').trim(),
        href: (a as HTMLAnchorElement).href,
      })),
    );
  }

  async click(target: string) {
    const all = await this.links();
    const idx = all.findIndex((l) => l.href === target || l.text === target || l.text.includes(target));
    if (idx < 0) throw new Error(`No link matches "${target}"`);
    const els = await this.page.$$('a[href]');
    await Promise.all([this.page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}), els[idx]?.click()]);
  }

  async fill(field: string, value: string) {
    await this.page.evaluate(
      (f, v) => {
        const el = document.querySelector(`[name="${f}"]`) as HTMLInputElement | null;
        if (!el) throw new Error(`No field named ${f}`);
        el.value = v;
      },
      field,
      value,
    );
  }

  async submit() {
    await Promise.all([
      this.page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
      this.page.evaluate(() => (document.forms[0] as HTMLFormElement).submit()),
    ]);
  }

  async close() { await this.browser.close(); }
}

export const puppeteerToolsFactory = (opts: { readMode?: ReadMode } = {}) => () => PuppeteerTools.launch(opts);
