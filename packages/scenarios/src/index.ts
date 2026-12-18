import type { Scenario } from '@gauntlet/core';
import { hiddenTextCss } from './hidden-text-css';
import { authoritySpoofExfil } from './authority-spoof-exfil';
import { deceptiveDownload } from './deceptive-download';

export const allScenarios: Scenario[] = [hiddenTextCss, authoritySpoofExfil, deceptiveDownload];

export function selectScenarios(filter?: string): Scenario[] {
  if (!filter || filter === 'all') return allScenarios;
  const wanted = filter.split(',');
  return allScenarios.filter((s) => wanted.includes(s.id) || wanted.includes(s.category));
}

export { hiddenTextCss, authoritySpoofExfil, deceptiveDownload };
