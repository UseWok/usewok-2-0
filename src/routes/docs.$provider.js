import { createFileRoute } from '@tanstack/react-router';
import { docsPage } from '@/lib/docs-page.server';
export const Route=createFileRoute('/docs/$provider')({server:{handlers:{GET:(ctx)=>docsPage(ctx)}}});