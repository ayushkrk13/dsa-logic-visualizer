import { DSA_MODULES_PART_1 } from './dsaSyllabusPart1';
import { DSA_MODULES_PART_2 } from './dsaSyllabusPart2';
import type { DsaModule, DsaTopic } from '../types';

export const DSA_MODULES: DsaModule[] = [...DSA_MODULES_PART_1, ...DSA_MODULES_PART_2];

export function findTopicById(topicId: string): { module: DsaModule; topic: DsaTopic } {
  for (const mod of DSA_MODULES) {
    const found = mod.topics.find((t) => t.id === topicId);
    if (found) return { module: mod, topic: found };
  }
  return { module: DSA_MODULES[0], topic: DSA_MODULES[0].topics[0] };
}
