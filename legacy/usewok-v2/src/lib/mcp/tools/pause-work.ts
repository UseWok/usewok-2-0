import { z } from 'zod';
import { defineAdminTool, administrativeCall } from '../context';

export default defineAdminTool({
  name: 'pause_work', title: 'Pause or resume campaign production',
  description: 'Pause production until an exact future date and time, including timezone, or pass null to resume. Keeps launch history, existing content and purchase dates.',
  inputSchema: { order_id: z.string().uuid(), until: z.string().datetime({ offset: true }).nullable() },
  enabled: ({ appContext }) => appContext.admin,
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  handler: (input, ctx) => administrativeCall(ctx, 'campaign.pause', input),
});