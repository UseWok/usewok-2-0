/** Preserve function/provider failure details rather than swallowing them in each AI view. */
export async function aiRequestError(error, data, fallback = 'The AI request could not finish. No alternative provider was used.') {
  if (data?.error) return String(data.error);
  try {
    const response = error?.context;
    if (response?.json) {
      const detail = await (response.clone?.() || response).json();
      if (detail?.error || detail?.message) return String(detail.error || detail.message);
    }
  } catch { /* Transport failures have no readable provider body. */ }
  return error?.message && !error.message.includes('non-2xx') ? error.message : fallback;
}
/** Parsed JSON body of a failed function call (code, credits…), or null. */
export async function aiErrorBody(error, data) {
  if (data?.code) return data;
  try {
    const response = error?.context;
    if (response?.json) return await (response.clone?.() || response).json();
  } catch { /* unreadable */ }
  return null;
}
