# Free Ableton Templates

A Next.js app that serves free Ableton templates from Cloudflare R2.

**Live site:** https://abletontemplates.vercel.app/

## Setup

1. Clone this repo
2. Copy `.env.example` to `.env.local` and fill in your R2 credentials
3. `npm install`
4. `npm run dev`

## Deploy to Vercel

1. Push this repo to GitHub
2. Go to vercel.com → New Project → Import your repo
3. Add these environment variables in Vercel:
   - `R2_ACCESS_KEY_ID`
   - `R2_SECRET_ACCESS_KEY`
   - `R2_ENDPOINT`
   - `R2_BUCKET_NAME`
   - `R2_PUBLIC_URL`
4. Deploy

## Adding Templates

Just upload files to your R2 bucket. The app refreshes the file list every hour (ISR).
