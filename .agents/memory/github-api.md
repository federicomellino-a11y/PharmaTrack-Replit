---
name: GitHub API large file push
description: How to push large files (server.py) to GitHub from Replit bash
---

## Rule
Never use `curl -d` for GitHub API pushes when the base64-encoded content is large (>50 KB). The shell arg list overflows.

**Why:** `server.py` is ~130 KB; base64 encoded ~175 KB — exceeds bash arg limit → `Argument list too long`.

**How to apply:** Always use `python3` with `urllib.request` for PUT /contents calls:
```python
import base64, json, urllib.request, os
token = os.environ['GITHUB_PERSONAL_ACCESS_TOKEN']
content = open('/tmp/fixed_server.py', 'rb').read()
encoded = base64.b64encode(content).decode('utf-8')
payload = json.dumps({"message": msg, "content": encoded, "sha": current_sha}).encode()
req = urllib.request.Request(url, data=payload, method='PUT', headers={...})
urllib.request.urlopen(req, timeout=90)
```

SHAs go stale if another push happened between fetch and push. Always fetch fresh SHA immediately before each push.
