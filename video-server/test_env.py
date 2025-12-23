#!/usr/bin/env python3
"""
Test script to verify the video generation environment is properly set up.
"""

import sys
import importlib

def test_import(module_name, package_name=None):
    """Test if a module can be imported"""
    try:
        if package_name:
            module = importlib.import_module(module_name, package_name)
        else:
            module = importlib.import_module(module_name)
        print(f"✅ {module_name}: Available")
        return True
    except ImportError as e:
        print(f"❌ {module_name}: Missing - {e}")
        return False

def main():
    print("🧪 Testing Video Generation Environment")
    print("=" * 40)

    # Test Python version
    version = sys.version_info
    if version.major >= 3 and version.minor >= 8:
        print(f"✅ Python {version.major}.{version.minor}.{version.micro}: OK")
    else:
        print(f"❌ Python {version.major}.{version.minor}.{version.micro}: Requires Python 3.8+")
        return False

    print()

    # Test core dependencies
    core_deps = [
        ('torch', 'PyTorch'),
        ('torchvision', 'TorchVision'),
        ('diffusers', 'Hugging Face Diffusers'),
        ('transformers', 'Hugging Face Transformers'),
        ('fastapi', 'FastAPI'),
        ('uvicorn', 'Uvicorn'),
        ('imageio', 'ImageIO'),
        ('PIL', 'Pillow'),
        ('numpy', 'NumPy'),
    ]

    core_ok = True
    for module_name, display_name in core_deps:
        if not test_import(module_name):
            core_ok = False

    print()

    # Test GPU availability
    try:
        import torch
        if torch.cuda.is_available():
            print(f"🚀 GPU: Available ({torch.cuda.get_device_name(0)})")
            print(f"💾 VRAM: {torch.cuda.get_device_properties(0).total_memory // 1024**3}GB")
        else:
            print("💻 GPU: Not available (using CPU)")
    except:
        print("❓ GPU: Unable to detect")

    print()

    # Test model loading capability
    try:
        from video_generator import get_video_generator
        generator = get_video_generator()
        health = generator.health_check()
        print("🎯 Video Generator: Initialized")
        print(f"📊 Model loaded: {health.get('model_loaded', False)}")
        print(f"💻 Device: {health.get('device', 'unknown')}")
        if health.get('cuda_available'):
            print(f"🚀 CUDA available: {health.get('cuda_memory', 'unknown')}")
    except Exception as e:
        print(f"❌ Video Generator: Failed to initialize - {e}")
        core_ok = False

    print()
    print("=" * 40)

    if core_ok:
        print("🎉 Environment test PASSED!")
        print("🚀 You can now run: python main.py")
        return True
    else:
        print("❌ Environment test FAILED!")
        print("💡 Run: ./setup.sh")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
