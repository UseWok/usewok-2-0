import { afterEach, describe, expect, it, vi } from 'vitest';
import { advanceRun, ensureScan, type ScanRun } from '@/lib/server/scan.server';
import { complete } from '@/lib/server/external-ai.server';

vi.mock('@/lib/server/external-ai.server', () => ({ providerConfigured: () => true, complete: vi.fn() }));
vi.mock('node:dns/promises', () => ({ resolve4: async () => ['8.8.8.8'], resolve6: async () => [] }));

const initial = (): ScanRun => ({
  id: 'run', user_id: 'user', workspace_id: 'workspace', url: 'https://acme.com/',
  status: 'queued', model: 'gpt-5-mini', prompts_target: 1, prompts_done: 0,
  cost_ceiling_usd: '0.005', cost_usd: '0', attempts: 0, started_at: null, updated_at: new Date().toISOString(), error: null,
});

function store(options: { saveError?: boolean; historical?: boolean; target?: number } = {}) {
  let row = options.historical ? { ...initial(), status: 'completed', url: 'https://other.com/' } : initial();
  row.prompts_target = options.target ?? 1;
  const observations: Record<string, unknown>[] = [];
  let inserts = 0;
  const cached = { ...initial(), id: 'historical', status: 'completed', started_at: new Date().toISOString() };
  const admin = { from(table: string) {
    let patch: Record<string, unknown> | null = null;
    let insert: Record<string, unknown> | null = null;
    const filters: Record<string, unknown> = {};
    let count = false;
    const execute = () => {
      if (table === 'scan_observations') {
        if (insert) {
          if (options.saveError) return { data: null, error: { message: 'storage failed' } };
          observations.push(insert);
        }
        return { data: observations, count: count ? observations.filter(o => o['status'] === 'ok').length : null, error: null };
      }
      if (insert) { inserts++; return { data: row, error: null }; }
      if (options.historical && filters['status'] === 'completed') return { data: cached, error: null };
      if (Object.entries(filters).some(([key, value]) => row[key as keyof ScanRun] !== value)) return { data: null, error: null };
      if (patch) row = { ...row, ...patch } as ScanRun;
      return { data: { ...row }, error: null };
    };
    const query = {
      update(value: Record<string, unknown>) { patch = value; return query; },
      insert(value: Record<string, unknown>) { insert = value; return query; },
      select(_columns: string, opts?: { count: string; head: boolean }) { count = !!opts; return query; },
      eq(key: string, value: unknown) { filters[key] = value; return query; },
      order() { return query; }, limit() { return query; }, or() { return query; },
      async single() { return execute(); }, async maybeSingle() { return execute(); },
      then(resolve: (value: ReturnType<typeof execute>) => unknown) { return Promise.resolve(execute()).then(resolve); },
    };
    return query;
  } };
  return { admin, row: () => row, observations, inserts: () => inserts };
}

afterEach(() => { vi.clearAllMocks(); vi.unstubAllGlobals(); });

describe('scan execution safeguards', () => {
  it('does not invoke the provider for an already running batch', async () => {
    const db = store();
    await advanceRun(db.admin, { ...initial(), status: 'running' });
    expect(complete).not.toHaveBeenCalled();
  });

  it('two overlapping polls perform only one provider call', async () => {
    const db = store();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<title>Acme</title>')));
    vi.mocked(complete).mockResolvedValue({ ok: true, text: '{}', model: 'gpt-5-mini', usage: {
      promptTokens: 10, completionTokens: 10, costUsd: 0.001, costSource: 'provider',
    } });
    await Promise.all([advanceRun(db.admin, initial()), advanceRun(db.admin, initial())]);
    expect(complete).toHaveBeenCalledTimes(1);
    expect(db.observations).toHaveLength(1);
    expect(db.row().status).toBe('completed');
  });

  it('records failed tasks as completed progress without calling them again', async () => {
    const db = store();
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<title>Acme</title>')));
    vi.mocked(complete).mockResolvedValue({ ok: false, error: 'provider_timeout' });
    await advanceRun(db.admin, initial());
    expect(db.row().prompts_done).toBe(1);
    expect(db.row().status).toBe('failed');
    await advanceRun(db.admin, db.row());
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it('releases a saved batch and resumes only its remaining tasks', async () => {
    const db = store({ target: 2 });
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<title>Acme</title>')));
    vi.mocked(complete).mockResolvedValue({ ok: true, text: '{}', model: 'gpt-5-mini', usage: {
      promptTokens: 10, completionTokens: 10, costUsd: 0.001, costSource: 'provider',
    } });
    const first = await advanceRun(db.admin, db.row(), 1);
    expect(first.status).toBe('queued');
    expect(first.prompts_done).toBe(1);
    const final = await advanceRun(db.admin, first, 1);
    expect(final.status).toBe('completed');
    expect(final.prompts_done).toBe(2);
    expect(final.cost_usd).toBe('0.00200000');
    expect(complete).toHaveBeenCalledTimes(2);
    expect(new Set(db.observations.map(o => o['prompt'])).size).toBe(2);
  });

  it('fails closed when a paid response cannot be stored', async () => {
    const db = store({ saveError: true });
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<title>Acme</title>')));
    vi.mocked(complete).mockResolvedValue({ ok: true, text: '{}', model: 'gpt-5-mini', usage: {
      promptTokens: 10, completionTokens: 10, costUsd: 0.001, costSource: 'provider',
    } });
    await expect(advanceRun(db.admin, initial())).rejects.toThrow('Unable to save');
    expect(db.row().status).toBe('failed');
    await advanceRun(db.admin, db.row());
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it('reuses an older matching scan instead of inserting another paid run', async () => {
    const db = store({ historical: true });
    const result = await ensureScan(db.admin, { userId: 'user', workspaceId: 'workspace', url: 'acme.com', pack: 'pro' });
    expect(result.id).toBe('historical');
    expect(result.status).toBe('completed');
    expect(db.inserts()).toBe(0);
  });
});