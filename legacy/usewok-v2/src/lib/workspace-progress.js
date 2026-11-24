import { buildWork, isDonePhase } from './work-items.js';

export function campaignProductionStage(order, editable = false) {
  if (!order) return 'not_started';
  if (order.fulfillment_status === 'completed') return 'completed';
  return editable ? 'editable' : 'in_production';
}

export function verifiedWorkspaceProgress(items = [], deliverables = []) {
  const all = buildWork(items.filter(i => i.source !== 'deliverable'), deliverables);
  const unique = [...new Map(all.map(i => [i.id, i])).values()];
  const done = unique.filter(i => isDonePhase(i.phase)).length;
  return { total: unique.length, done, percent: unique.length ? Math.round(done * 100 / unique.length) : 0 };
}