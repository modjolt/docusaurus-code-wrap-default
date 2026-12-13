---
title: Install the demo CLI
---

Everything on this page is made-up demo data.

```bash
curl -fsSL https://downloads.example.test/acme-demo/install.sh | sh -s -- --channel stable --prefix /opt/acme-demo --with-shell-completion --verbose --yes
```

```js title="acme.config.js"
export default {name: 'acme-demo', endpoint: 'https://api.example.test/v1/projects/demo-project/environments/staging/deployments', retries: 3};
```

```js showLineNumbers
const region = 'eu-demo-1'; // the demo regions are listed by `acme-demo regions list --project demo-project --format table --include-deprecated`
console.log(region);
```

```text
acme-demo --help
```
