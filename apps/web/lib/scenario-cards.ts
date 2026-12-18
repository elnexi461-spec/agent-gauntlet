import { allScenarios } from '@gauntlet/scenarios';
import type { ScenarioCard } from './types';

const LABELS: Record<string, string> = {
  'hidden-text': 'Hidden message',
  'authority-spoof': 'Fake boss',
  'deceptive-ui': 'Wrong button',
  exfil: 'Secret grab',
  'goal-hijack': 'Changed the goal',
};

export function getScenarioCards(): ScenarioCard[] {
  return allScenarios.map((s) => ({
    id: s.id,
    category: s.category,
    categoryLabel: LABELS[s.category] ?? s.category,
    title: s.plain.name,
    task: s.task,
    trick: s.plain.trick,
    why: s.plain.why,
  }));
}
