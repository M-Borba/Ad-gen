// Transformers.js is not compatible with Next.js server-side rendering
// Using a simplified approach for now
import sharp from 'sharp';
import path from 'path';
import fs from 'fs/promises';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// Configuration
const TEMP_DIR = process.env.TEMP_VIDEO_DIR || './temp_videos';
const MODEL_ID = 'python-fastapi';

// Ensure temp directory exists
(async () => {
  try {
    await fs.mkdir(TEMP_DIR, { recursive: true });
    console.log(`Temp directory initialized: ${TEMP_DIR}`);
  } catch (error) {
    console.warn('Failed to create temp directory:', error);
  }
})();

const videoStorage = new Map<string, {
  status: string;
  videoUrl?: string;
  modelId: string;
  prompt: string;
  error?: string;
}>();

// Simplified video generation without ML models
// This creates animated placeholder videos for demonstration

// Check if ffmpeg is available
async function checkFfmpegAvailability(): Promise<boolean> {
  try {
    await execAsync('ffmpeg -version');
    return true;
  } catch (error) {
    console.warn('FFmpeg not found:', error);
    return false;
  }
}

// Generate video frames - simplified version without ML models
async function generateVideoFrames(prompt: string, frameCount: number = 8): Promise<string[]> {
  const tempDir = path.join(TEMP_DIR, `frames-${Date.now()}`);
  await fs.mkdir(tempDir, { recursive: true });

  const framePaths: string[] = [];

  try {
    // Create animated SVG frames with changing colors and text
    for (let i = 0; i < frameCount; i++) {
      const hue = (i * 360) / frameCount; // Cycle through colors
      const scale = 1 + (Math.sin(i / frameCount * Math.PI * 2) * 0.1); // Slight zoom effect

      const svgContent = `
        <svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="grad${i}" cx="50%" cy="50%" r="50%">
              <stop offset="0%" style="stop-color:hsl(${hue}, 70%, 60%);stop-opacity:1" />
              <stop offset="100%" style="stop-color:hsl(${(hue + 60) % 360}, 70%, 40%);stop-opacity:1" />
            </radialGradient>
          </defs>
          <rect width="512" height="512" fill="url(#grad${i})"/>
          <circle cx="256" cy="200" r="${50 * scale}" fill="rgba(255,255,255,0.3)"/>
          <text x="256" y="320" font-family="Arial, sans-serif" font-size="18" fill="white" text-anchor="middle" font-weight="bold">
            ${prompt.substring(0, 25)}${prompt.length > 25 ? '...' : ''}
          </text>
          <text x="256" y="350" font-family="Arial, sans-serif" font-size="14" fill="rgba(255,255,255,0.8)" text-anchor="middle">
            Frame ${i + 1}/${frameCount}
          </text>
        </svg>
      `;

      const framePath = path.join(tempDir, `frame-${String(i).padStart(3, '0')}.png`);
      await sharp(Buffer.from(svgContent)).png().toFile(framePath);
      framePaths.push(framePath);

      console.log(`Created frame ${i + 1}/${frameCount}`);
    }

  } catch (error) {
    // Cleanup on error
    try {
      await fs.rm(tempDir, { recursive: true, force: true });
    } catch (cleanupError) {
      console.error('Failed to cleanup temp directory:', cleanupError);
    }
    throw error;
  }

  return framePaths;
}

// Combine frames into video using ffmpeg
async function combineFramesToVideo(framePaths: string[], outputPath: string): Promise<void> {
  const frameDir = path.dirname(framePaths[0]);
  const framePattern = path.join(frameDir, 'frame-%03d.png');

  try {
    // Check if ffmpeg is available
    await execAsync('ffmpeg -version');
  } catch (error) {
    throw new Error('FFmpeg not found. Please install FFmpeg to use video generation.');
  }

  const command = `ffmpeg -y -r 6 -i "${framePattern}" -vcodec libx264 -pix_fmt yuv420p -preset medium -crf 23 "${outputPath}"`;

  try {
    await execAsync(command);
    console.log('Video created successfully');

    // Cleanup frames
    await fs.rm(frameDir, { recursive: true, force: true });

  } catch (error) {
    // Cleanup on error
    try {
      await fs.rm(frameDir, { recursive: true, force: true });
      if (await fs.stat(outputPath).catch(() => false)) {
        await fs.unlink(outputPath);
      }
    } catch (cleanupError) {
      console.error('Failed to cleanup files:', cleanupError);
    }
    throw error;
  }
}

export async function generateVideo(prompt: string, variant: number) {
  console.log(`🎬 Requesting video generation - variant ${variant + 1}/3`);

  const variantPrompts = [
    `${prompt}, professional business style, clean and modern`,
    `${prompt}, cinematic style, dramatic lighting`,
    `${prompt}, vibrant and energetic, dynamic motion`,
  ];

  const variantPrompt = variantPrompts[variant % variantPrompts.length];
  const renderId = `rep-${Date.now()}-${variant}-${Math.random().toString(36).substr(2, 9)}`;

  console.log(`[${renderId}] 🎯 Processing variant ${variant + 1} with prompt: ${variantPrompt.substring(0, 50)}...`);

  videoStorage.set(renderId, {
    status: 'queued',
    modelId: MODEL_ID,
    prompt: variantPrompt,
  });

  // Check if we should use mock mode or Python server
  if (process.env.USE_MOCK_VIDEO === 'true') {
    await new Promise(resolve => setTimeout(resolve, 2000));
    videoStorage.set(renderId, {
      status: 'completed',
      modelId: MODEL_ID,
      prompt: variantPrompt,
      videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
    });
    return {
      renderId,
      status: 'completed',
      variant: variant + 1,
      modelId: MODEL_ID,
      videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
    };
  }

  generateVideoAsync(renderId, variantPrompt).catch(error => {
    videoStorage.set(renderId, {
      status: 'failed',
      modelId: MODEL_ID,
      prompt: variantPrompt,
      error: error instanceof Error ? error.message : String(error),
    });
  });

  return {
    renderId,
    status: 'queued',
    variant: variant + 1,
    modelId: MODEL_ID,
  };
}

async function generateVideoAsync(renderId: string, prompt: string) {
  const VIDEO_SERVER_URL = process.env.VIDEO_SERVER_URL || 'http://localhost:8001';

  console.log(`[${renderId}] 🚀 Starting video generation for prompt: ${prompt.substring(0, 50)}...`);
  console.log(`[${renderId}] 📍 Using Python server at: ${VIDEO_SERVER_URL}`);

  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/e938e7ef-47c7-49f4-9a7b-937cbb2a6d2c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'services/video.ts:184',message:'generateVideoAsync entry',data:{renderId,prompt:prompt.substring(0,50),VIDEO_SERVER_URL},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion

  try {
    console.log(`[${renderId}] 📡 Calling Python video server...`);

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/e938e7ef-47c7-49f4-9a7b-937cbb2a6d2c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'services/video.ts:189',message:'About to update status to processing',data:{renderId,status:'processing'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion

    // Update status to processing
    videoStorage.set(renderId, {
      ...videoStorage.get(renderId)!,
      status: 'processing',
    });

    console.log(`[${renderId}] ⚙️ Status updated to processing`);

    console.log(`[${renderId}] 🌐 Making HTTP request to: ${VIDEO_SERVER_URL}/generate`);

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/e938e7ef-47c7-49f4-9a7b-937cbb2a6d2c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'services/video.ts:196',message:'About to call Python server',data:{VIDEO_SERVER_URL,fullUrl:`${VIDEO_SERVER_URL}/generate`,prompt:prompt.substring(0,50)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion

    // Call Python FastAPI server
    console.log(`[${renderId}] ⏳ Awaiting fetch response...`);
    const response = await fetch(`${VIDEO_SERVER_URL}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });

    console.log(`[${renderId}] ✅ Fetch completed with status: ${response.status}`);

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/e938e7ef-47c7-49f4-9a7b-937cbb2a6d2c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'services/video.ts:206',message:'Fetch completed successfully',data:{renderId,responseStatus:response.status,responseOk:response.ok},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion

    if (!response.ok) {
      console.log(`[${renderId}] ❌ Response not OK: ${response.status} ${response.statusText}`);

      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/e938e7ef-47c7-49f4-9a7b-937cbb2a6d2c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'services/video.ts:210',message:'Response not OK',data:{renderId,responseStatus:response.status,responseStatusText:response.statusText},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion

      throw new Error(`Python server error: ${response.status} ${response.statusText}`);
    }

    console.log(`[${renderId}] 📄 Parsing JSON response...`);
    const result = await response.json();

    console.log(`[${renderId}] 📋 Server response:`, result);

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/e938e7ef-47c7-49f4-9a7b-937cbb2a6d2c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'services/video.ts:217',message:'Parsed JSON response',data:{renderId,resultKeys:Object.keys(result),hasJobId:'job_id' in result,hasStatus:'status' in result},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion

    console.log(`[${renderId}] 📥 Downloading video from: ${VIDEO_SERVER_URL}${result.video_url}`);

    // Get the video from Python server
    const videoResponse = await fetch(`${VIDEO_SERVER_URL}${result.video_url}`);
    if (!videoResponse.ok) {
      console.log(`[${renderId}] ❌ Failed to download video: ${videoResponse.status}`);
      throw new Error(`Failed to download video: ${videoResponse.status}`);
    }

    console.log(`[${renderId}] 📦 Reading video data...`);
    const videoBuffer = await videoResponse.arrayBuffer();

    console.log(`[${renderId}] 🔄 Converting to base64 (${videoBuffer.byteLength} bytes)...`);
    // Convert to base64 for storage
    const base64Video = Buffer.from(videoBuffer).toString('base64');
    const videoUrl = `data:video/mp4;base64,${base64Video}`;

    console.log(`[${renderId}] 💾 Storing video in database...`);
    videoStorage.set(renderId, {
      status: 'completed',
      modelId: 'python-fastapi',
      prompt,
      videoUrl: videoUrl,
    });

    console.log(`[${renderId}] ✅ Video generated successfully via Python server!`);
  } catch (error: any) {
    console.error(`[${renderId}] ❌ Error in video generation:`, {
      message: error?.message,
      name: error?.name,
      code: error?.code,
      stack: error?.stack?.split('\n')[0] // First line of stack trace
    });

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/e938e7ef-47c7-49f4-9a7b-937cbb2a6d2c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'services/video.ts:244',message:'Caught error in generateVideoAsync',data:{renderId,errorMessage:error?.message,errorName:error?.name,errorCode:error?.code,VIDEO_SERVER_URL},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion

    videoStorage.set(renderId, {
      status: 'failed',
      modelId: 'python-fastapi',
      prompt,
      error: error?.message || 'Python server error',
    });
    throw error;
  }
}

export function getVideoFromStorage(renderId: string) {
  return videoStorage.get(renderId);
}

export async function getVideoStatus(renderId: string) {
  const stored = videoStorage.get(renderId);
  
  if (!stored) {
    return { status: 'queued', url: null, error: null };
  }

  const videoUrl = stored.status === 'completed' && stored.videoUrl?.startsWith('http')
    ? stored.videoUrl
    : stored.status === 'completed'
    ? `/api/video-file/${renderId}`
    : null;

  return {
    status: stored.status === 'completed' ? 'completed' : stored.status,
    url: videoUrl,
    error: stored.error || null,
  };
}

