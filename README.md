# Video Generation Studio for LinkedIn Ads

A Next.js application that generates AI-powered video ads using Shotstack API.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Shadcn/ui
- **Backend**: Next.js API Routes
- **Video Engine**: Shotstack API (Free tier available)
- **Validation**: Zod

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` file:
```bash
# Optional: Add Shotstack API key for real video generation
# SHOTSTACK_API_KEY=your_shotstack_api_key_here

# If no API key is provided, mock videos will be used
```

3. Run development server:
```bash
npm run dev
```

## Free AI Video Generation APIs

Currently using mock data. Here are some free AI video APIs to consider:

### 🎬 **Free Tier Options to Research:**

1. **Runway ML** - Free tier with watermarks
2. **Pika Labs** - Free credits for new users
3. **Synthesia** - Limited free tier
4. **HeyGen** - Free tier available
5. **Steve.ai** - Freemium model
6. **Raw Shorts** - Free tier
7. **InVideo** - Free plan available
8. **Lumen5** - Free tier with branding

### 🔄 **Integration Steps:**

1. **Choose an API** with a generous free tier
2. **Get API key** from their dashboard
3. **Update `services/video.ts`** with the new API endpoints
4. **Test the integration**

### 📋 **API Requirements:**

- Text-to-video generation
- Video status checking
- Direct video URL returns (preferred)
- Reasonable rate limits

Would you like help integrating any of these APIs?

4. Open [http://localhost:3000](http://localhost:3000)

## Features

- Input company information (URL, product name, message, audience)
- Generate AI script (currently mock, ready for LLM integration)
- Create 3 video variants with different styles
- Real-time video generation via Shotstack API

## Technical Approach

- **Dual-generation pipelines**: the frontend can call Shotstack through `services/video.ts` for the cloud-based rendering or send the prompt to the local FastAPI server (`video-server/`) that attempts to load Hugging Face diffusion models when hardware allows.
- **Script-first workflow**: data from `VideoGenerationForm` is validated with Zod, turned into a storyboard in `services/ai.ts`, and returned for user edits before any video job is queued.
- **Three stylistic variants**: each video generation request issues three Shotstack renderings with distinct style presets to make the LinkedIn ads feel unique.
- **Graceful fallback**: when the Hugging Face model fails to load (common on macOS due to disk/symlink issues), the backend logs the failure and returns a mock video to keep the UI responsive.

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

## Key Decisions & Trade-offs

- **Shotstack + FastAPI**: Shotstack provides a dependable SaaS render pipeline, while the FastAPI server demonstrates what a fully local, self-hosted video path would look like if the team can provide GPUs or more disk space.
- **Mock fallback**: instead of leaving the UI broken when models or GPUs are missing, the project returns scripted placeholders so that product demos and UX flows stay intact.
- **Strong typing & validation**: by leaning on Next.js, TypeScript, and Zod, the project reduces unexpected failures when feeding prompts into LLMs or external APIs.

## Limitations & Assumptions

- The Hugging Face text-to-video model (`damo-vilab/text-to-video-ms-1.7b`) cannot be loaded on the current macOS machine because of its large size (~15 GB) and symlink resolution issues (`Errno 2`). The FastAPI server detects this and switches to mock video generation instead of blocking the UI.
- Running the local video server assumes ≥8 GB RAM, ≈10 GB free disk, and Python 3.9+; laptops without those resources should rely on Shotstack or other hosted providers.
- Mock videos are acceptable for demonstrating the workflow; production deployments should supply a valid Shotstack API key or run the server in beefy hardware.

## Review Focus

1. **Architecture**: dual video generation path (Shotstack + FastAPI) and fallback behavior.
2. **Error handling**: logging around failed Hugging Face loads and the mock-video fallback.
3. **UX**: editable scripts, three distinct variations, and optional video modifications.
4. **Documentation clarity**: setup steps, assumptions, and limitation notes for future contributors.
