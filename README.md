# WCO – Holding Page

Static website. No dependencies, build step, wallet connection or backend.

## Local preview

Requires Python 3.9+.

```bash
python3 preview.py --port 8086
```

Open http://localhost:8086. This server is for local use only.

## Deployment

**Vercel:** Use this directory as the project root. The supplied `vercel.json` publishes only `site/` and configures the security headers. Use a clean static project, without legacy functions or rewrites.

**Nginx:** Serve only `site/` from a dedicated TLS virtual host. Set the root in `deployment/nginx-holding.conf`, include it at server level, use the appropriate MIME types and redirect HTTP to HTTPS. Verify TLS and configuration with `nginx -t` before reloading. Do not combine the configuration with legacy proxy or API locations.

Check the actual hosting headers, 404 responses, video and Instagram viewer before switching production. Verify separately that legacy backend routes are isolated or intentionally preserved. Confirm HTTPS before applying the one-year HSTS policy.

## Content

`site/index.html` contains the curated Instagram posts and their dates. Update the post, URL, matching shortcode and local thumbnail together. The gallery does not auto-refresh. If public files change, update `deployment/public_files.json` and the Nginx allowlist.

Instagram previews load only when selected, inside a restricted iframe; direct links remain available. Review rights and privacy obligations for media before publishing. Font licence files are in `site/assets/`.
