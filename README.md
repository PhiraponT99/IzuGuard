# SecScan Dashboard

A small open-source web app (Next.js + TypeScript) that scans pasted text for leaked secrets
and shows the results in a dashboard. Built as a base for more automated, security-focused workflows.

## Features (v0.1)

- Secret detection: AWS keys, GitHub tokens, Slack tokens, private key blocks, generic assigned secrets
- Redacted findings only: full secrets are never returned or stored
- Security headers, input size limit, CI with typecheck, tests, build and `npm audit`

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm test
```

## Roadmap

- [ ] Dependency vulnerability scan (OSV.dev API)
- [ ] Scan a GitHub repo by URL
- [ ] Scheduled scans and alerts
- [ ] Login and role-based access
- [ ] Audit log

## Contributing

Issues and PRs are welcome. See [SECURITY.md](SECURITY.md) for reporting vulnerabilities.

## License

MIT
