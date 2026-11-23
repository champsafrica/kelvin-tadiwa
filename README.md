# kelvintadiwa.com

Static export of the Kelvin Tadiwanashe author website, deployed on Vercel.
Every push to `main` deploys to production.

- `vercel.json`: clean URLs, and `/_next/image?url=/x` serves `/x` (the export has no image optimiser).
- The contact form opens an email to author@kelvintadiwa.com; there is no server code.
