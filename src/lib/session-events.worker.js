import { createClient } from "@base44/sdk";

self.onmessage = ({ data }) => {
  const { token, appId, rowId } = data;
  const client = createClient({ token, appId, serverUrl: self.location.origin, analytics: { enabled: false } });
  client.entities.AccountSession.subscribe(({ id, type, data: row }) => {
    if (id === rowId && (type === "delete" || row?.revoked)) self.postMessage("revoked");
  });
  // Catch a revocation that arrived between the page access check and subscription.
  client.entities.AccountSession.get(rowId).then((row) => {
    if (row.revoked) self.postMessage("revoked");
  }).catch((error) => {
    if (error.status === 401 || error.status === 404) self.postMessage("revoked");
  });
};