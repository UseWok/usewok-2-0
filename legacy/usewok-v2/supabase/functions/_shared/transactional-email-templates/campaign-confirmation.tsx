import * as React from 'npm:react@18.3.1'
import type { TemplateEntry } from './registry.ts'
import { CTA, Note, P, Shell, Title } from '../email-ui.tsx'

interface Props { pack?: string; company?: string; workspaceUrl?: string; complimentary?: boolean; test?: boolean; youtube?: boolean; custom?: boolean; addon?: string }
const Confirmation = ({pack='UseWok',company,workspaceUrl='https://usewok.com/app',complimentary=false,test=false,youtube=false,custom=false,addon}:Props) => (
 <Shell preview={`${test?'Internal test · ':''}${addon ? `${addon} confirmed` : `${pack} ${complimentary?'activated':'purchase confirmed'}`}`}>
  <Title>{test?'Internal campaign test':addon?'Your extra is confirmed':complimentary?'Your pack is activated':'Thank you for your purchase'}</Title>
  <P>{addon?`${addon} has been added to your campaign.`:`Your ${pack} pack${company?` for ${company}`:''} is ready in your workspace.`}</P>
  {!addon?<P>Personalize your campaign within 48 hours, or launch it when you’re ready. UseWok handles production.</P>:null}
  {youtube?<P>Your YouTube video and 3 Shorts are included. Add your video direction in Work.</P>:null}
  {custom?<P>We’ve received your custom campaign request. An expert will follow up by email within 5 business days.</P>:null}
  <CTA href={workspaceUrl}>{addon?'View your work':'Open your workspace'}</CTA>
  <Note>{test?'Internal test only. No payment was made and nothing will be published externally.':complimentary?'This is a complimentary activation. No card was charged.':'Your payment is confirmed. You won’t be charged again for this one-time purchase.'}</Note>
 </Shell>
)
export const template={component:Confirmation,subject:(d:Record<string,unknown>)=>`${d.test?'Internal test · ':''}${d.addon||d.pack||'UseWok'} ${d.complimentary?'activated':'confirmed'} · UseWok`,displayName:'Campaign confirmation',previewData:{pack:'Bundle',company:'Your SaaS',youtube:true,custom:true}} satisfies TemplateEntry