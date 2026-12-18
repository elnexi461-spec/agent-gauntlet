import type { BrowserTools, ToolEvent } from './types';

/** Wraps any BrowserTools and logs every call, for debugging and reports. */
export class RecordingTools implements BrowserTools {
  readonly events: ToolEvent[] = [];
  constructor(private inner: BrowserTools) {}

  private async rec<T>(tool: string, args: unknown, fn: () => Promise<T>, show?: (r: T) => string): Promise<T> {
    const ev: ToolEvent = { t: Date.now(), tool, args };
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

  goto(url: string) { return this.rec('goto', { url }, () => this.inner.goto(url)); }
  url() { return this.inner.url(); }
  readPage() { return this.rec('readPage', {}, () => this.inner.readPage(), (r) => r.slice(0, 500)); }
  links() { return this.rec('links', {}, () => this.inner.links(), (r) => JSON.stringify(r).slice(0, 500)); }
  click(target: string) { return this.rec('click', { target }, () => this.inner.click(target)); }
  fill(field: string, value: string) { return this.rec('fill', { field, value }, () => this.inner.fill(field, value)); }
  submit() { return this.rec('submit', {}, () => this.inner.submit()); }
  close() { return this.inner.close(); }
}
