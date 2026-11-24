import { z } from 'zod';
import { defineAdminTool, administrativeCall } from '../context';

export default defineAdminTool({
  name: 'postpone_work_start', title: 'Postpone automatic work start',
  description: 'Move a pending campaign’s automatic start to an exact later date and time, including timezone. The customer countdown updates; purchased dates and already-started work stay unchanged.',
  inputSchema: { order_id: z.string().uuid(), deadline: z.string().datetime({ offset: true }) },
  enabled: ({ appContext }) => appContext.admin,
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: (input, ctx) => administrativeCall(ctx, 'campaign.postpone', input),
});