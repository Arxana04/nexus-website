# NEXUS

NEXUS is a student-led space science and technology club. This site uses React, TypeScript, Vite, Tailwind CSS, Canvas 2D, Three.js, React Three Fiber and GSAP ScrollTrigger.

## Run locally

Use a Vite-supported Node.js release (20.19+ or 22.12+).

```sh
npm ci
npm run dev
npm run build
npm run preview
```

## Update the site

Club information, events, contact channels and public member profiles live in [src/content.ts](src/content.ts). The draft club statement and labeled example events can be replaced with approved copy. Use ISO 8601 timestamps with an offset for confirmed dates, and an IANA time zone for display. Registration links and countdowns appear only for configured upcoming events. Add approved photographs and imagery under `public/images/`. The nebula and sample event covers are generated illustrations. The static binary satellite was captured from the [Three.js scene](src/components/SatelliteScene.tsx).

Official contact details, recruitment, the privacy policy and member profiles become visible when configured. Use an active recruitment URL in `recruitingUrl` when the club is accepting applications.

## Configure production

Copy [.env.example](.env.example) to `.env.local` as needed.

- Set `VITE_SITE_URL` to the production HTTPS origin to generate the canonical URL, social-sharing metadata and sitemap.
- Set `VITE_CONTACT_ENDPOINT` to a public HTTPS endpoint that accepts JSON with `name`, `email`, `subject` and `message`. Return a successful HTTP status and `{"received":true}` only after durable receipt. Configure allowed origins, validation, rate limiting and spam protection on the server. If the endpoint stays empty, visitors can exercise form validation in demo mode.
- Publish the `dist/` build on an HTTPS host with security headers. Allow the contact endpoint in the host's Content Security Policy when enabling submissions.

The binary satellite transitions into planetary orbits on scroll. Visitors who prefer reduced motion or have WebGL disabled see the static satellite. Example events are excluded from structured event data.
