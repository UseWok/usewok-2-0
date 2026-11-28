/** Stable hashes distinguish a genuine lost-response retry from reuse with different input. */
export function canonicalRequest(value) {
 if (Array.isArray(value)) return `[${value.map(canonicalRequest).join(',')}]`;
 if (value && typeof value === 'object') return `{${Object.keys(value).sort().map(k => `${JSON.stringify(k)}:${canonicalRequest(value[k])}`).join(',')}}`;
 return JSON.stringify(value);
}
export function receiptReplay(receipt, hash) {
 if (!receipt) return null;
 if (receipt.request_hash !== hash) return { success: false, error: 'Idempotency key reused with different input', http_status: 409 };
 return { ...receipt.result, workspace_updated: false, duplicate: true };
}
/** Additional destination reports preserve earlier evidence and the original publication time. */
export function reportedDestinations(current, incoming) {
 const result = new Map();
 for (const destination of [...(current || []), ...(incoming || [])]) result.set(`${destination.platform}:${destination.url}`, destination);
 return [...result.values()];
}