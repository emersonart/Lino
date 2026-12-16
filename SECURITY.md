# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `1.x` (latest minor/patch) | ✅ |
| `< 1.0` | ❌ |

## Privacy & Security Architecture

- **100% Client-Side Processing**: Lino processes all resume data, PDF parsing, image OCR, and PDF generation locally inside the user's browser. No user documents or personal data are transmitted to remote servers.
- **Input & Import Sanitization**: Profile photo uploads and `.lino.json` project imports strictly allow only base64 `PNG`/`JPEG`/`WebP` image data URLs (blocking SVG scripts and remote tracking URLs), validate hex color tokens, enforce file-size limits, and strip prototype-pollution keys (`__proto__`, `constructor`, `prototype`).
- **Hardened Static Docker Option**: `Dockerfile`, `docker/nginx.conf`, and `docker-compose.yml` run as a non-root `nginx-unprivileged` container with `read_only: true`, dropped Linux capabilities, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and a strict `Content-Security-Policy`. Always terminate HTTPS/TLS at your reverse proxy or CDN when deploying publicly.

## Reporting a Vulnerability

If you discover a security vulnerability in Lino or any of its dependencies:

1. **Do not** open a public GitHub issue with exploit details.
2. Use GitHub's **Private Vulnerability Reporting** (Security Advisories) in the [emersonart/Lino](https://github.com/emersonart/Lino/security) repository, or contact the maintainer (**Emerson Dantas**, `@emersonart`) privately.
3. Include clear reproduction steps, affected versions, and impact assessment.

We aim to acknowledge reports within 72 hours and ship a patched release promptly.
