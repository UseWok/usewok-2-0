import { describe, it, expect } from 'vitest';
import { agentStrategy, agentMayRun } from '@/lib/workspace-credit-math';
describe('agent credit strategy', () => {
  it('stops at zero', () => { expect(agentStrategy(0, 100)).toBe('stopped'); expect(agentMayRun('stopped', 'high')).toBe(false); });
  it('adapts to balance', () => {
    expect(agentStrategy(80, 100)).toBe('full');
    expect(agentStrategy(30, 100)).toBe('economy');
    expect(agentStrategy(10, 100)).toBe('essential');
  });
  it('drops low priority first', () => {
    expect(agentMayRun('economy', 'low')).toBe(false);
    expect(agentMayRun('essential', 'normal')).toBe(false);
    expect(agentMayRun('essential', 'high')).toBe(true);
  });
});
