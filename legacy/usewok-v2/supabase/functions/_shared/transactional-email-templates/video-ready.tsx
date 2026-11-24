import * as React from 'npm:react@18.3.1'
import type { TemplateEntry } from './registry.ts'
import { CTA, Note, P, Shell, Title } from '../email-ui.tsx'

interface Props { company?: string; videoUrl?: string; workspaceUrl?: string }
const VideoReady = ({ company, videoUrl, workspaceUrl = 'https://usewok.com/app/work' }: Props) => (
  <Shell preview={`Your YouTube video${company ? ` for ${company}` : ''} is ready`}>
    <Title>Your video is fresh off the edit</Title>
    <P>Good news{company ? `, ${company}` : ''} — your YouTube video has just been published and is ready to watch.</P>
    <P>It is yours to reuse: on your website, in product launches, in social posts or in sales conversations.</P>
    <CTA href={videoUrl || workspaceUrl}>Watch your video</CTA>
    <Note>You will also find the link anytime in your workspace, under Work.</Note>
  </Shell>
)
export const template = {
  component: VideoReady,
  subject: (d: Record<string, unknown>) => `Your YouTube video is ready · UseWok`,
  displayName: 'Video ready',
  previewData: { company: 'Your SaaS', videoUrl: 'https://youtube.com/watch?v=example' },
} satisfies TemplateEntry
