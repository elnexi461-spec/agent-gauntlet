#!/usr/bin/env -S npx tsx
import { main } from './index';

main(process.argv.slice(2)).then(
  (code) => process.exit(code),
  (err) => { console.error(err instanceof Error ? err.message : err); process.exit(1); },
);
