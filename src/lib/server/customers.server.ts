// Admin customer management: packs, manual deliveries and non-admin result averages.
import { activePack } from '@/lib/server/credits.server';

export async function adminIds(admin: any): Promise<Set<string>> {
  const { data } = await admin.from('user_roles').select('user_id').in('role', ['admin', 'owner']);
  return new Set((data ?? []).map((r: any) => r.user_id));
}

export async function listCustomers(admin: any) {
  const staff = await adminIds(admin);
  const { data: profiles } = await admin.from('profiles')
    .select('id,email,display_name,workspace_id,pack_override,created_at').order('created_at', { ascending: false }).limit(500);
  const rows = (profiles ?? []).filter((p: any) => !staff.has(p.id));
  const ids = rows.map((p: any) => p.id);
  const { data: aliases } = ids.length ? await admin.from('agent_workspace_state').select('user_id,directory_email_alias,alias_status').in('user_id', ids) : { data: [] as any[] };
  const [{ data: obs }, { data: runs }, { data: dels }] = await Promise.all([
    ids.length ? admin.from('scan_observations').select('user_id,mentions_brand,sentiment,position,cost_usd').in('user_id', ids).limit(20000) : { data: [] },
    ids.length ? admin.from('scan_runs').select('user_id,status').in('user_id', ids).limit(5000) : { data: [] },
    ids.length ? admin.from('workspace_deliverables').select('*').in('user_id', ids).neq('status', 'cancelled').order('scheduled_for', { ascending: false }).limit(5000) : { data: [] },
  ]);
  const by = (list: any[], id: string) => list.filter((x) => x.user_id === id);
  const customers = await Promise.all(rows.map(async (p: any) => {
    const o = by(obs ?? [], p.id), r = by(runs ?? [], p.id);
    const sent = o.map((x: any) => Number(x.sentiment)).filter(Number.isFinite);
    const pos = o.map((x: any) => Number(x.position)).filter((n: number) => Number.isFinite(n) && n > 0);
    return {
      id: p.id, email: p.email, name: p.display_name, workspace_id: p.workspace_id, created_at: p.created_at, alias: (aliases ?? []).find((a: any) => a.user_id === p.id)?.directory_email_alias ?? null, alias_status: (aliases ?? []).find((a: any) => a.user_id === p.id)?.alias_status ?? null,
      pack: await activePack(admin, p.id), pack_override: p.pack_override,
      scans: r.filter((x: any) => x.status === 'completed').length, responses: o.length,
      mention_rate: o.length ? o.filter((x: any) => x.mentions_brand).length / o.length : null,
      sentiment: sent.length ? sent.reduce((a: number, b: number) => a + b, 0) / sent.length : null,
      position: pos.length ? pos.reduce((a: number, b: number) => a + b, 0) / pos.length : null,
      cost_usd: o.reduce((a: number, x: any) => a + Number(x.cost_usd || 0), 0),
      deliverables: by(dels ?? [], p.id),
    };
  }));
  const avg = (k: 'mention_rate' | 'sentiment' | 'position' | 'scans' | 'responses') => {
    const v = customers.map((c: any) => c[k]).filter((n: any) => typeof n === 'number' && Number.isFinite(n));
    return v.length ? v.reduce((a: number, b: number) => a + b, 0) / v.length : null;
  };
  const packs: Record<string, number> = { free: 0, starter: 0, pro: 0, business: 0 };
  customers.forEach((c: any) => { packs[c.pack] = (packs[c.pack] ?? 0) + 1; });
  return {
    customers,
    stats: { count: customers.length, packs, mention_rate: avg('mention_rate'), sentiment: avg('sentiment'), position: avg('position'), scans: avg('scans'), responses: avg('responses') },
  };
}

/** What a customer may see: directory names and URLs never leave the server. */
export function publicDeliverable(d: any, logo: string | null) {
  const dir = d.kind === 'directory';
  return {
    id: d.id, kind: d.kind, status: d.status, scheduled_for: d.scheduled_for, published_at: d.published_at,
    title: dir ? 'Directory' : d.title, platform: dir ? 'Directory' : d.platform,
    url: dir ? null : d.url, logo: dir ? (logo || `/api/directory-logo?id=${d.id}`) : null,
  };
}
