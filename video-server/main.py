from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel
import uuid
import asyncio
from pathlib import Path

# #region agent log
import json
def log_debug(message, data=None, hypothesisId="A"):
    try:
        with open('/Users/mborba/Desktop/Code/ML/Ad-gen/.cursor/debug.log', 'a') as f:
            f.write(json.dumps({
                "timestamp": __import__('time').time() * 1000,
                "location": "main.py",
                "message": message,
                "data": data or {},
                "sessionId": "debug-session",
                "runId": "run1",
                "hypothesisId": hypothesisId
            }) + '\n')
    except:
        pass
# #endregion

# #region agent log
log_debug("Starting main.py imports", {}, "A")
# #endregion

try:
    from video_generator import get_video_generator
    # #region agent log
    log_debug("Successfully imported get_video_generator", {}, "A")
    # #endregion
except ImportError as e:
    # #region agent log
    log_debug("Failed to import get_video_generator", {"error": str(e), "error_type": type(e).__name__}, "A")
    # #endregion
    print(f"❌ [PYTHON] Import error: {e}")
    raise

app = FastAPI(title="Video Generation Service")
VIDEOS_DIR = Path("./generated_videos")
VIDEOS_DIR.mkdir(exist_ok=True)
print(f"📁 [PYTHON] Videos directory initialized: {VIDEOS_DIR.absolute()}")

# #region agent log
log_debug("About to initialize video generator", {}, "A")
# #endregion

# Initialize video generator (lazy loading)
try:
    video_generator = get_video_generator()
    # #region agent log
    log_debug("Video generator initialized successfully", {}, "A")
    # #endregion
except Exception as e:
    # #region agent log
    log_debug("Failed to initialize video generator", {"error": str(e), "error_type": type(e).__name__}, "A")
    # #endregion
    print(f"❌ [PYTHON] Video generator init error: {e}")
    raise

class VideoRequest(BaseModel):
    prompt: str

@app.post("/generate")
async def generate_video(request: VideoRequest):
    """Generate a video from text prompt"""
    job_id = str(uuid.uuid4())

    print(f"🎬 [PYTHON] Received video generation request for prompt: {request.prompt[:50]}...")
    print(f"🆔 [PYTHON] Assigned job ID: {job_id}")

    try:
        print(f"🎬 [PYTHON] Starting real video generation...")

        # Generate video using ML model
        video_path = VIDEOS_DIR / f"{job_id}.mp4"

        # Run video generation (this may take time)
        success = video_generator.generate_video(request.prompt, video_path)

        if not success:
            print(f"❌ [PYTHON] Video generation failed for job {job_id}")
            raise HTTPException(status_code=500, detail="Video generation failed - model may not be available")

        if not video_path.exists():
            print(f"❌ [PYTHON] Video file not created for job {job_id}")
            raise HTTPException(status_code=500, detail="Video file was not created")

        print(f"✅ [PYTHON] Video generation completed for job {job_id}")
        print(f"📤 [PYTHON] Returning response for job {job_id}")

        return {
            "job_id": job_id,
            "status": "completed",
            "video_url": f"/video/{job_id}"
        }

    except Exception as e:
        print(f"❌ [PYTHON] Error in video generation: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Video generation failed: {str(e)}")

@app.get("/video/{job_id}")
async def get_video(job_id: str):
    """Get generated video file"""
    print(f"📥 [PYTHON] Video download request for job: {job_id}")

    video_path = VIDEOS_DIR / f"{job_id}.mp4"
    print(f"📂 [PYTHON] Looking for video at: {video_path}")

    if not video_path.exists():
        print(f"❌ [PYTHON] Video file not found for job: {job_id}")
        raise HTTPException(status_code=404, detail="Video not found")

    file_size = video_path.stat().st_size
    print(f"📤 [PYTHON] Serving video file ({file_size} bytes) for job: {job_id}")

    return FileResponse(video_path, media_type="video/mp4")

@app.get("/health")
async def health():
    """Health check"""
    print("🏥 [PYTHON] Health check requested")

    # Get video generator health info
    generator_health = video_generator.health_check()

    return {
        "status": "healthy",
        "message": "Python video server is running",
        "video_generator": generator_health
    }

if __name__ == "__main__":
    import uvicorn
    print("🚀 [PYTHON] Starting Video Generation Server...")
    print(f"📍 [PYTHON] Server will run on: http://localhost:8001")
    print(f"📁 [PYTHON] Videos will be stored in: {VIDEOS_DIR}")
    uvicorn.run(app, host="0.0.0.0", port=8001)
