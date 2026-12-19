# Pangarkar Prism Boutique

Pangarkar Prism Boutique is a responsive Next.js fashion platform for curated collections, collected work, customer reviews, bespoke enquiries, customization, and WhatsApp concierge communication.

## Features

- Curated homepage featuring six featured creations.
- Eight-image Collected Works preview with a complete catalogue CTA.
- Customer Reviews section with a manual, touch-friendly carousel.
- Full collected-work catalogue with category and featured filters.
- Collected works portfolio with Sold Out status.
- Personal liked-work board stored in the visitor's browser.
- Bespoke customization studio.
- Server-backed content and product management.
- Secure owner login with PBKDF2 password hashing and signed HTTP-only cookies.
- Sold-out image uploads with size, type, and signature validation.
- Publish/unpublish product controls.
- Revision history and restoration.
- Unsaved-change warnings and deletion undo.
- Persistent bespoke enquiry inbox.
- SEO metadata, canonical URLs, structured data, robots.txt, and sitemap.xml.
- Mobile-first responsive layouts, swipe navigation, keyboard controls, and descriptive image alt text.

## Public routes

| Route | Purpose |
| --- | --- |
| `/` | Curated homepage, customer reviews, and collected-work preview |
| `/catalogue` | Complete collected fashion catalogue |
| `/customization` | Bespoke customization studio |
| `/liked` | Visitor liked-work board |
| `/about` | Brand philosophy and craft story |
| `/contact` | Bespoke and atelier enquiries |
| `/robots.txt` | Search crawler rules |
| `/sitemap.xml` | Public sitemap |


## Owner administration

Open owner mode through:

```text
/?admin=true
/?mode=admin
/#admin
```

On the first visit, create an owner password of at least 12 characters. The password is hashed with PBKDF2 and is not stored in plaintext. Owner sessions expire after 12 hours.

The owner editor provides:

- Site and social information
- Product editing and publishing
- Sold-out and collected-work management
- Image upload, removal, ordering context, and alt text
- Revision history and restoration
- Bespoke enquiry inbox and status management
- Reset to source defaults

All owner actions require an authenticated server session. Login attempts are rate-limited.

## Server data

Runtime content is stored on the local persistent filesystem:

```text
data/admin.json       Owner authentication configuration
data/boutique.json    Published and draft boutique state
data/enquiries.json   Received bespoke enquiries
public/uploads/       Uploaded images
```

The `data/` directory and uploaded files are excluded from Git. Persistent storage must be attached when deploying to a server. Stateless platforms such as a read-only serverless environment require an external database and object storage instead.

## APIs

| Route | Purpose |
| --- | --- |
| `/api/catalogue` | Public published catalogue |
| `/api/admin/auth` | Owner setup, login, logout, and session status |
| `/api/admin/state` | Authenticated content state and revisions |
| `/api/admin/upload` | Authenticated image upload and deletion |
| `/api/enquiries` | Public enquiry submission and authenticated inbox management |

API mutations require authentication where indicated. Public enquiry submission is rate-limited.

## Security

- PBKDF2 password hashing with a random salt.
- HMAC-signed, HTTP-only, strict SameSite session cookies.
- Secure cookies in production.
- 12-hour session expiry.
- Login and enquiry rate limits.
- Auth guards on owner APIs.
- Image MIME, signature, size, and storage validation.
- Request payload size limits.
- Security headers including CSP, frame denial, MIME sniffing prevention, HSTS, and permissions policy.
- Private runtime data excluded from source control.

For production HTTPS, configure a trusted reverse proxy or platform certificate. Review the CSP and third-party integrations before adding external scripts or media hosts.

## Requirements

- Node.js 20.9 or newer (required by Next.js 16)
- npm
- Persistent writable filesystem for the disk-backed implementation

## Local development

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`.

Create a production build:

```bash
npm run build
npm start
```

## Deployment environment

Set:

```bash
NEXT_PUBLIC_SITE_URL=https://pangarkarprism.vercel.app
# Set to true only when x-forwarded-for/x-real-ip are written by your trusted reverse proxy.
TRUST_PROXY=true
```

For a production deployment:

1. Use HTTPS.
2. Attach persistent storage to `data/` and `public/uploads/`.
3. Ensure the Node process can read and write both directories.
4. Back up `data/` and `public/uploads/` regularly.
5. Configure at least one real owner password immediately.
6. Set real business contact and WhatsApp values.
7. Submit `/sitemap.xml` to search engines.
8. Verify robots and canonical URLs after DNS configuration.

The application is ready for Node-based persistent hosting. It is not ready for a stateless serverless deployment until the filesystem-backed storage is replaced by a database and object storage.

## Answer-engine optimization

The platform includes:

- Page-specific titles and descriptions.
- Canonical URLs.
- Open Graph metadata.
- Organization, WebSite, WebPage, and FAQ JSON-LD.
- Semantic headings and accessible controls.
- Question-oriented FAQ content.
- Sold-out versus bespoke-enquiry explanations.
- Crawlable public routes and sitemap entries.
- Descriptive alt text for collected works and catalogue images.

## Validation

```bash
npm run build
npx tsc --noEmit
```

## License

Proprietary and crafted for Pangarkar Prism Boutique. All rights reserved.
