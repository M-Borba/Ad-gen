# Video Generation Studio for LinkedIn Ads

A Next.js application that generates AI-powered video ads by orchestrating the local FastAPI video server and offering controlled mock fallbacks for low-resource environments.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Shadcn/ui
- **Backend**: Next.js API Routes
- **AI Script Generation**: Ollama with llama3:8b-instruct-q4_K_M + template fallback
- **Video Engine**: Local FastAPI server with Hugging Face diffusion models + mock fallback
- **Validation**: Zod

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the FastAPI video server (needed for real renders):
```bash
npm run video-server
```

3. Run development server:
```bash
npm run dev
```

## Ollama Setup (Optional - for AI Script Generation)

For enhanced script generation, you can run Ollama locally:

1. Install Ollama:
```bash
# macOS
brew install ollama

# Linux/Windows
curl -fsSL https://ollama.ai/install.sh | sh
```

2. Pull the base model:
```bash
ollama pull llama3.2:3b
```

3. Create the custom script generation model:
```bash
cd ollama
ollama create script-model -f Modelfile
```

4. Test the model (optional):
```bash
ollama run ad-script-generator
```

**Note**: Script generation works with or without Ollama. If Ollama isn't running, the system gracefully falls back to template-based scripts.

## Free AI Video Generation APIs

Currently the repo ships with the FastAPI pipeline wired up locally. In the future you can swap `services/video.ts` to target any hosted provider if you prefer not to run the server locally.

4. Open [http://localhost:3000](http://localhost:3000)

## Features

- Input company information (URL, product name, message, audience)
- Generate AI-powered scripts with Ollama (llama3:8b-instruct-q4_K_M) or template fallback
- Create 3 video variants with different styles
- Real-time video generation via the FastAPI video server

## Technical Approach

- **Single-generation pipeline**: `services/video.ts` orchestrates the local FastAPI server (`video-server/`) to run Hugging Face diffusion models when available and falls back to the mock generator otherwise.
- **Script-first workflow**: data from `VideoGenerationForm` is validated with Zod, turned into an AI-generated script via Ollama in `services/ai.ts` (with template fallback), and returned for user edits before any video job is queued.
- **Three stylistic variants**: the backend reuses the script while tweaking adjectives, pacing, and tone so that each prompt feels distinct.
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
├── ai.ts            # Script generation helpers
├── video.ts          # Python server integration + mock generator
lib/
├── schemas.ts       # Zod validation schemas
├── utils.ts         # Utility functions
```

## Key Decisions & Trade-offs

- **FastAPI-first approach**: The Python server gives a reproducible local pipeline; the front-end can fall back to mock renders without requiring any API keys.
- **Ollama integration with fallback**: AI script generation uses local Ollama when available, gracefully falling back to templates to ensure the feature never breaks.
- **Mock fallback**: instead of leaving the UI broken when models or GPUs are missing, the project returns scripted placeholders so that product demos and UX flows stay intact.
- **Strong typing & validation**: by leaning on Next.js, TypeScript, and Zod, the project reduces unexpected failures when feeding prompts into LLMs or external APIs.

## Limitations & Assumptions

- The Hugging Face model (`damo-vilab/text-to-video-ms-1.7b`) still demands ~15 GB of disk and ~8 GB RAM. The FastAPI server detects loading failures (often `Errno 2` on macOS) and uses the mock generator to keep the UI responsive.
- Running the local server assumes ≥8 GB RAM, ≈10 GB free disk, and Python 3.9+; demonstrations can rely on the fallback generator if these requirements are unmet.
- Mock videos are acceptable for demos; for production you can either upgrade hardware or replace the FastAPI server with a hosted provider.

## Review Focus

1. **Architecture**: FastAPI-powered rendering and mock fallback with transparent status reporting.
2. **Error handling**: clear logging when the Hugging Face load fails and the mock generator steps in.
3. **UX**: editable scripts, three distinct variations, and optional video modifications.
4. **Documentation clarity**: setup steps, assumptions, and limitation notes for future contributors.
