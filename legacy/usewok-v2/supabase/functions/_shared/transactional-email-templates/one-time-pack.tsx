import * as React from 'npm:react@18.3.1'
import type { TemplateEntry } from './registry.ts'
import { CTA, Note, P, Shell, Strong, Title } from '../email-ui.tsx'

interface Props { variant?: 'scan' | 'article' | 'boost_article' | 'boost_post'; company?: string; articleUrl?: string; postUrl?: string; score?: number; prompts?: number; mentions?: number; workspaceUrl?: string }
const link = { color: '#0a0a0a' }
function tips(rate: number) {
  if (rate >= 0.5) return ['Keep publishing answers to the questions where you already appear.', 'Add comparison pages against the names AIs cite next to you.', 'Refresh your best pages every month so assistants keep quoting current facts.']
  if (rate >= 0.15) return ['Write one article per question where a competitor is cited instead of you.', 'State plainly on your homepage who you are for and what you replace.', 'Get listed on the directories and reviews assistants read most.']
  return ['Publish clear answer pages for the exact questions buyers ask AIs.', 'Describe your product in one plain sentence everywhere: site, directories, social profiles.', 'Earn mentions on third-party pages; assistants trust them more than your own site.']
}
const OneTimePack = ({ variant = 'article', company, articleUrl, postUrl, score, prompts = 0, mentions = 0, workspaceUrl = 'https://usewok.com/app/visibility' }: Props) => {
  if (variant === 'scan') {
    const rate = prompts ? mentions / prompts : 0
    return <Shell preview={`Your AI visibility report${company ? ` for ${company}` : ''}`}>
      <Title>Your AI visibility report</Title>
      <P>We asked ChatGPT, Gemini and Claude the questions your buyers ask{company ? ` about products like ${company}` : ''}.</P>
      <P><Strong>{mentions} of {prompts}</Strong> answers named you{typeof score === 'number' ? <> · visibility score <Strong>{score}/100</Strong></> : null}.</P>
      <P><Strong>What to do next</Strong></P>
      {tips(rate).map((t) => <P key={t}>• {t}</P>)}
      <CTA href={workspaceUrl}>See every answer</CTA>
      <Note>Every figure comes from real answers collected today. Nothing is estimated.</Note>
    </Shell>
  }
  if (variant === 'boost_post') return <Shell preview="Your Founder Spotlight is live on X">
    <Title>Your Founder Spotlight is live</Title>
    <P>The UseWok founder just posted about {company || 'your product'} on X.</P>
    {postUrl ? <P><a href={postUrl} style={link}>{postUrl}</a></P> : null}
    {postUrl ? <CTA href={postUrl}>View the post</CTA> : null}
  </Shell>
  return <Shell preview={`Your article is live on the UseWok blog`}>
    <Title>Your article is live</Title>
    <P>Your dedicated article{company ? ` about ${company}` : ''} is published on the UseWok blog, with its premium visual.</P>
    {articleUrl ? <P><a href={articleUrl} style={link}>{articleUrl}</a></P> : null}
    {articleUrl ? <CTA href={articleUrl}>Read the article</CTA> : null}
    {variant === 'boost_article' ? <Note>Your Founder Spotlight post on X follows in a couple of days. We will email you its link.</Note> : <Note>The article stays online. Share it wherever your buyers are.</Note>}
  </Shell>
}
export const template = {
  component: OneTimePack,
  subject: (d: Record<string, any>) => d.variant === 'scan' ? 'Your AI visibility report · UseWok' : d.variant === 'boost_post' ? 'Your Founder Spotlight is live · UseWok' : 'Your article is live · UseWok',
  displayName: 'One-time pack delivered',
  previewData: { variant: 'scan', company: 'Your SaaS', score: 42, prompts: 60, mentions: 14 },
} satisfies TemplateEntry
