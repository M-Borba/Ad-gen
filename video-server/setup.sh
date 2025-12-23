#!/bin/bash

echo "🎬 Video Generation Server Setup (Conda)"
echo "========================================"

# Check if conda is installed
echo "📋 Checking for conda..."
if ! command -v conda &> /dev/null; then
    echo "📦 Installing Miniconda..."

    # Detect architecture
    if [[ $(uname -m) == "arm64" ]]; then
        echo "🍎 Apple Silicon detected - installing Miniconda for ARM64"
        curl -O https://repo.anaconda.com/miniconda/Miniconda3-latest-MacOSX-arm64.sh
    else
        echo "💻 Intel/AMD detected - installing Miniconda for x86_64"
        curl -O https://repo.anaconda.com/miniconda/Miniconda3-latest-MacOSX-x86_64.sh
    fi

    bash Miniconda3-latest-*.sh -b -p $HOME/miniconda3
    rm Miniconda3-latest-*.sh

    # Add to PATH
    export PATH="$HOME/miniconda3/bin:$PATH"
    echo 'export PATH="$HOME/miniconda3/bin:$PATH"' >> ~/.zshrc

    echo "✅ Miniconda installed successfully"
fi

echo "✅ Conda found"

# Remove existing environment if it exists
echo "🧹 Cleaning up existing video-server environment..."
conda env remove -n video-server --yes 2>/dev/null || true

# Create conda environment
echo "📦 Creating conda environment..."
conda create -n video-server python=3.9 -y

# Activate environment
echo "🔄 Activating environment..."
source $HOME/miniconda3/bin/activate video-server

# Install PyTorch via conda (better compatibility)
echo "🧠 Installing PyTorch via conda..."
conda install pytorch torchvision torchaudio -c pytorch -y

# Install Python dependencies with compatible versions
echo "📦 Installing Python packages..."
# Critical fixes for NumPy 2.0 and huggingface_hub compatibility
pip install "numpy<2.0.0"          # PyTorch compatibility (NumPy 1.x)
pip install "diffusers>=0.27.0"    # Fixes cached_download import error
pip install "huggingface_hub>=0.20.0"  # Compatible with newer diffusers
pip install "transformers>=4.40.0"
pip install "accelerate>=0.25.0"
pip install "fastapi==0.104.1"
pip install "uvicorn[standard]==0.24.0"
pip install "pydantic==2.5.0"
pip install "imageio[ffmpeg]==2.31.0"
pip install "imageio-ffmpeg==0.4.9"
pip install "pillow==10.1.0"

echo ""
echo "🎉 Conda setup complete!"
echo ""
echo "🚀 To start the server:"
echo "   conda activate video-server"
echo "   python main.py"
echo ""
echo "📝 To deactivate environment:"
echo "   conda deactivate"
echo ""
echo "🌐 Server will run on: http://localhost:8001"
echo "📖 API docs available at: http://localhost:8001/docs"

# Test the installation
echo ""
echo "🧪 Testing installation..."
python -c "
import numpy as np
import torch
from diffusers import DiffusionPipeline
print(f'✅ NumPy: {np.__version__} (compatible)')
print(f'✅ PyTorch: {torch.__version__}')
print(f'✅ MPS available: {torch.backends.mps.is_available()}')
print('✅ All imports successful!')
" || echo "⚠️  Test failed, but setup completed"