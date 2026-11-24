import * as React from 'npm:react@18.3.1'
import type { TemplateEntry } from './registry.ts'
import { CTA, Note, P, Shell, Strong, Title } from '../email-ui.tsx'

interface Props { company?: string; articles?: number; posts?: number; directories?: number; other?: number; workspaceUrl?: string }
const line = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
const CampaignReport = ({ company, articles = 0, posts = 0, directories = 0, other = 0, workspaceUrl = 'https://usewok.com/app' }: Props) => (
  <Shell preview={`Your campaign report${company ? ` for ${company}` : ''}: everything is done`}>
    <Title>Your campaign is complete</Title>
    <P>Everything planned for {company ? <Strong>{company}</Strong> : 'your SaaS'} is done. Here is what we delivered:</P>
    {articles > 0 ? <P>• <Strong>{line(articles, 'article', 'articles')}</Strong> published</P> : null}
    {posts > 0 ? <P>• <Strong>{line(posts, 'post', 'posts')}</Strong> published</P> : null}
    {directories > 0 ? <P>• <Strong>{line(directories, 'directory submission', 'directory submissions')}</Strong> completed</P> : null}
    {other > 0 ? <P>• <Strong>{line(other, 'other deliverable', 'other deliverables')}</Strong> delivered</P> : null}
    <CTA href={workspaceUrl}>See the full report in your workspace</CTA>
    <Note>In the coming days, we will keep updating your directory submissions and your workspace so everything works even better for you.</Note>
  </Shell>
)
export const template = {
  component: CampaignReport,
  subject: (d: Record<string, any>) => `Your campaign report${d?.company ? ` · ${d.company}` : ''} · UseWok`,
  displayName: 'Campaign report',
  previewData: { company: 'Your SaaS', articles: 4, posts: 12, directories: 25 },
} satisfies TemplateEntry
