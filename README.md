# Video Generation Studio for LinkedIn Ads

A Next.js application that generates AI-powered video ads using Shotstack API.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Shadcn/ui
- **Backend**: Next.js API Routes
- **Video Engine**: Shotstack API (Sandbox)
- **Validation**: Zod

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` file:
```bash
SHOTSTACK_API_KEY=gsEzEIDLFzS90JrYo102DLydrQIRmp1chCGHhUqc
```

3. Run development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Features

- Input company information (URL, product name, message, audience)
- Generate AI script (currently mock, ready for LLM integration)
- Create 3 video variants with different styles
- Real-time video generation via Shotstack API

## API Routes

- `POST /api/generate-script` - Generate ad script from company info
- `POST /api/generate-videos` - Generate 3 video variants

## Architecture

```
app/
├── api/              # Next.js API routes
├── components/       # React components
services/             # External service integrations
├── ai.ts            # Script & Shotstack JSON generation
├── video.ts         # Shotstack API integration
lib/
├── schemas.ts       # Zod validation schemas
├── utils.ts         # Utility functions
```
