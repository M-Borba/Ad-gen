#!/bin/bash

# Start the video generation server
echo "Starting Video Generation Server on http://localhost:8001"

# Check if we're in a conda environment
if [[ ! -z "$CONDA_DEFAULT_ENV" ]]; then
    echo "✅ Using conda environment: $CONDA_DEFAULT_ENV"
    python -m uvicorn main:app --host 0.0.0.0 --port 8001 --reload
else
    echo "❌ Conda environment not activated!"
    echo ""
    echo "Please activate the conda environment first:"
    echo "   conda activate video-server"
    echo "   python main.py"
    echo ""
    echo "Or if you haven't set it up yet:"
    echo "   ./setup.sh"
    echo ""
    exit 1
fi
