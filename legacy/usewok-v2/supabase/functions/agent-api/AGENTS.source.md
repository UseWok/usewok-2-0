# agent-api rules
- Agent publication reports (POST /publish, PATCH /status) require the current approved version and verified public URL; repost:true replaces the URL and keeps the old one in metadata.public_url_history, because customer approval and publication evidence are never bypassed.
