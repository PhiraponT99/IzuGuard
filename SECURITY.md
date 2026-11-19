# Security Policy

## Reporting a vulnerability

Please do not open a public issue for security problems.
Use GitHub's "Report a vulnerability" (Security tab > Advisories) on this repository.
We aim to acknowledge reports within 7 days.

## Design principles

- Scanned input is processed in memory and is never stored or logged.
- Findings only show a redacted preview; full secrets are never returned.
- Request size is capped (1 MB) and input is validated on the server.
