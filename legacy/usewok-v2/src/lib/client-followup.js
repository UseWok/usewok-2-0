export const FOLLOWUP_DAYS = [
  { day: 0, work: 'Confirm the order, scope and promised publications.', mail: 'Mail 1 — Welcome', subject: 'Your Growth order and next steps' },
  { day: 1, work: 'Review the product and collect missing information.', mail: 'Mail 2 — Grouped questions', subject: 'A few questions about your product' },
  { day: 2, work: 'Use the replies and identify blockers.', mail: 'Essential reply missing', condition: 'missing_reply', subject: 'Information needed to continue your campaign' },
  { day: 3, work: 'Define the angles and start production.', mail: 'Mail 3 — Production starts', subject: 'Your Growth production is starting' },
  { day: 4, work: 'Write the content and check the facts.' },
  { day: 5, work: 'Publish the long-term SEO article and check its link.', mail: 'Mail 4 — Published article', condition: 'seo', subject: 'Your long-term SEO article is live' },
  { day: 6, work: 'Publish or submit the first items; record exact statuses.' },
  { day: 7, work: 'Review published, submitted and outstanding items.', mail: 'Mail 5 — Progress update', subject: 'Your Growth progress update' },
  { day: 8, work: 'Produce and publish the next items.' },
  { day: 9, work: 'Check available links and handle change requests.' },
  { day: 10, work: 'Decide whether a correction or replacement is needed.', mail: 'Result or deadline changed', condition: 'result_changed', subject: 'An update to your Growth delivery' },
  { day: 11, work: 'Finish the remaining content and publications.' },
  { day: 12, work: 'Close the ten-day production stage; record actual statuses.', mail: 'Problem to announce', condition: 'problem', subject: 'An important update on your campaign' },
  { day: 13, work: 'Check live publications: text, product name and links.' },
  { day: 14, work: 'Correct errors within your control.' },
  { day: 15, work: 'Check the last outstanding items.' },
  { day: 16, work: 'Prepare the recap with all available links.' },
  { day: 17, work: 'Final verification if the service is not complete.', mail: 'Closure — all publications verified', condition: 'closure', subject: 'Your Growth campaign: final recap' },
  { day: 21, work: 'Offer a separate subscription only after the closure email.', mail: 'Separate subscription offer', condition: 'offer', subject: 'Optional next steps with Authority' },
];

export function emailEligibility(step, followup) {
  if (!step.mail) return { allowed: false, reason: 'No email scheduled' };
  if (!followup.enabled) return { allowed: false, reason: 'Follow-up paused' };
  if (step.day > followup.current_day) return { allowed: false, reason: 'Not due yet' };
  const has = (day) => followup.steps?.some((s) => s.day === day && s.email_sent_at);
  if (has(step.day)) return { allowed: false, reason: 'Recorded as sent' };
  const gates = {
    missing_reply: [followup.missing_reply, 'Only if an essential reply is missing'],
    result_changed: [followup.result_changed, 'Only if the promised result or deadline changes'],
    problem: [followup.problem, 'Only if a problem needs announcing'],
    seo: [Boolean(followup.evidence?.seo_url) && followup.steps?.some((s) => s.day === 5 && s.work_done_at), 'Requires the published SEO article and its working link checked'],
    closure: [followup.all_verified, 'Requires all promised publications live and a final human link check'],
    offer: [has(17), 'Requires the closure email recorded as sent'],
  };
  const gate = gates[step.condition];
  return gate && !gate[0] ? { allowed: false, reason: gate[1] } : { allowed: true, reason: '' };
}

export function followupDue(followup) {
  if (!followup?.enabled) return [];
  return FOLLOWUP_DAYS.filter((s) => s.day <= followup.current_day).map((s) => {
    const saved = followup.steps?.find((v) => v.day === s.day);
    const offerReady = s.day !== 21 || followup.steps?.some((v) => v.day === 17 && v.email_sent_at);
    return { ...s, work_due: !saved?.work_done_at && Boolean(offerReady), email_due: emailEligibility(s, followup).allowed };
  }).filter((s) => s.work_due || s.email_due);
}

export function followupMailto(email, step, followup) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '') || email.length > 255) return null;
  if (!emailEligibility(step, followup).allowed) return null;
  const body = step.condition === 'seo' ? `Published article: ${followup.evidence.seo_url}\n\n` : '';
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(step.subject)}&body=${encodeURIComponent(body)}`;
}