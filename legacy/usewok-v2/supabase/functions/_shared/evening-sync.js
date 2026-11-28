export function eveningSyncPolicy(at = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {timeZone:'Europe/Paris', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', hourCycle:'h23'}).formatToParts(at);
  const value = type => parts.find(part => part.type === type)?.value;
  const date = `${value('year')}-${value('month')}-${value('day')}`;
  return {date, eventType:`campaign.sync.nightly.${date}`, due:Number(value('hour'))>=20, timezone:'Europe/Paris', hour:20};
}