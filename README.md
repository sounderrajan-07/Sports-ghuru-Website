# Sports Ghuru — Website (pps/web + pps/api + packages/shared)

Public multi-sport web showcase, live scoring, academy free trials, turf enquiries, tournaments, legal pages, direct UPI payment flow, and English/Tamil newsroom.

> **Mobile App** is maintained separately in pps/mobile of the main monorepo.

## Vercel Deployment
ercel.json is pre-configured with two services:
- **web** (pps/web) → Vite React app served on /*
- **pi** (pps/api) → Express + Prisma API served on /api/* and /sitemap.xml

## Required Environment Variables (Set in Vercel Project Settings)
### API
- DATABASE_URL — Neon PostgreSQL pooled connection string
- PAYMENTS_MODE=upi — Direct UPI QR + manual UTR verification (no Razorpay required)
- FRONTEND_URL — Public site URL (e.g. https://sportsghuru.in)
- JWT_SECRET — Strong random secret
- COOKIE_SECRET — Different strong random secret

### Web
- VITE_UPI_ID — Your real receiving UPI ID
- VITE_UPI_PAYEE_NAME — Payee name shown in UPI apps
- VITE_SUPPORT_WHATSAPP — WhatsApp number with country code (e.g. 91XXXXXXXXXX)
