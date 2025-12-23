# Video Generation Server

FastAPI server with Hugging Face Diffusers for **free local text-to-video generation**.

## Quick Setup

```bash
# One-command conda setup (works on both Intel and Apple Silicon)
./setup.sh

# Activate environment and start
conda activate video-server
python main.py
```

## Manual Setup

### Step 1: Install Conda
```bash
# Download and install Miniconda
curl -O https://repo.anaconda.com/miniconda/Miniconda3-latest-MacOSX-arm64.sh  # Apple Silicon
# or
curl -O https://repo.anaconda.com/miniconda/Miniconda3-latest-MacOSX-x86_64.sh  # Intel

bash Miniconda3-latest-*.sh -b -p $HOME/miniconda3
rm Miniconda3-latest-*.sh

# Add to PATH (add this to your ~/.zshrc)
export PATH="$HOME/miniconda3/bin:$PATH"
```

### Step 2: Create Environment
```bash
# Create conda environment
conda create -n video-server python=3.9 -y

# Activate environment
conda activate video-server
```

### Step 3: Install Dependencies
```bash
# Install PyTorch (via conda for best compatibility)
conda install pytorch torchvision torchaudio -c pytorch -y

# Install Python packages
pip install -r requirements.txt
```

### Step 4: Start the Server
```bash
python main.py
```

## Environment Features

The server automatically:
- ✅ Downloads AI model on first run (~600MB)
- ✅ Creates isolated Python environment
- ✅ Handles GPU/CPU detection
- ✅ Provides detailed error messages
- ✅ Includes comprehensive logging

## Usage

```bash
# Activate environment and start server
conda activate video-server
python main.py

# Or from project root
npm run video-server
```

Server runs on `http://localhost:8001` by default.

## API Testing

```bash
# Test health endpoint
curl http://localhost:8001/health

# Generate a video
curl -X POST http://localhost:8001/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt": "A beautiful sunset over mountains"}'

# Check generation status
curl http://localhost:8001/status/{job_id}
```

## API Endpoints

### POST `/generate`
Generate a video from text prompt using direct text-to-video diffusion.

**Request:**
```json
{
  "prompt": "A beautiful sunset over mountains"
}
```

**Response:**
```json
{
  "job_id": "uuid-string",
  "status": "completed",
  "video_url": "/video/uuid-string"
}
```

### GET `/video/{job_id}`
Download the generated video file.

### GET `/health`
Health check endpoint.

## How It Works

The server uses direct **text-to-video** diffusion models to generate short video clips from text prompts.

## Configuration

- `VIDEO_MODEL`: Environment variable for text-to-video model name (default: "cerspense/zeroscope_v2_576w")
- Port: Set via `VIDEO_SERVICE_PORT` environment variable (default: 8001)

## Current Implementation

- ✅ **Mock Mode**: Creates placeholder videos when ML models aren't available
- ✅ **Real Mode**: Uses direct text-to-video diffusion
- ✅ **Automatic Fallback**: Falls back to mock generation if models fail to load or dependencies are missing

## Troubleshooting & Notes

- **Model load failures**: On macOS and other disk-constrained machines, Hugging Face may report `Errno 2` or broken symlinks when reading cached files (e.g., `models--damo-vilab--text-to-video-ms-1.7b`). If that happens, the server falls back to mock video generation; inspect `stderr`/`stdout` logs to confirm the fallback was triggered.
- **Hardware expectations**: Running the text-to-video model locally comfortably requires at least 8 GB RAM, 10+ GB free disk, and (for GPU) appropriate CUDA libraries. When those resources are not available you can continue working with the provided mock mode or swap in any hosted renderer you prefer.
- **Alternative models**: For lighter local demos, swap `VIDEO_MODEL` in `main.py` to a smaller open-source checkpoint (e.g., `cerspense/zeroscope_v2_576w`) to reduce RAM/disk usage, but expect lower fidelity.
