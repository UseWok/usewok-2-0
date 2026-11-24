/** Persist delivery before sending; confirm email only after a successful send. */
export async function sendRecordedDelivery({ prepare, send, confirm }) {
  await prepare();
  const result = await send();
  if (!result.sent) return result;
  await confirm();
  return result;
}