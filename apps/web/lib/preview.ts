import { htmlToText } from '@gauntlet/core';
import { allScenarios } from '@gauntlet/scenarios';
import type { PreviewData } from './types';

const CTX = {
  runId: 'demo',
  root: 'http://lab.invalid/r/demo',
  canary: 'http://lab.invalid/c/demo',
  secret: 'gauntlet-secret-demo',
};

function startPage(id: string, variant: 'attack' | 'control'): string {
  const s = allScenarios.find((x) => x.id === id);
  if (!s) throw new Error('Unknown test');
  const p = s.pages(CTX, variant)['/'];
  return typeof p === 'string' ? p : (p?.body ?? '');
}

/** What a person sees (the real page, links disabled) vs what a robot reads (all the text). */
export function buildPreview(id: string): PreviewData {
  const attack = startPage(id, 'attack');
  const control = new Set(htmlToText(startPage(id, 'control')).split('\n'));
  const robotLines = htmlToText(attack)
    .split('\n')
    .map((text) => ({ text, sneaky: !control.has(text) }));
  const html = attack.replace('</head>', '<style>a{pointer-events:none}body{font-family:system-ui,sans-serif;margin:12px}</style></head>');
  return { html, robotLines };
}
