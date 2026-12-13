---
title: Per-block overrides
---

Everything on this page is made-up demo data.

```bash wordWrap=false
acme-demo deploy --project demo-project --environment staging --image registry.example.test/acme/demo-service:1.2.3 --replicas 3 --wait
```

```bash wordWrap
acme-demo logs --project demo-project --environment staging --since 2h --filter 'level=error OR level=warn' --format json --follow
```

```bash
acme-demo status --project demo-project --environment staging --output wide --show-events --show-replicas --show-health-checks
```
