import { NextRequest, NextResponse } from 'next/server'
import { getVideoFromStorage } from '@/services/video'

export async function GET(
  request: NextRequest,
  { params }: { params: { renderId: string } }
) {
  try {
    const { renderId } = params

    if (!renderId) {
      return new NextResponse('Video ID is required', { status: 400 })
    }

    const videoData = getVideoFromStorage(renderId)

    if (!videoData || !videoData.videoUrl) {
      return new NextResponse('Video not found', { status: 404 })
    }

    if (videoData.status !== 'completed') {
      return new NextResponse('Video not ready yet', { status: 202 })
    }

    // Check if videoUrl is an external URL (from providers like fal-ai or local service)
    if (videoData.videoUrl.startsWith('http://') || videoData.videoUrl.startsWith('https://')) {
      // For local service URLs, proxy the request
      if (videoData.videoUrl.includes('localhost') || videoData.videoUrl.includes('127.0.0.1')) {
        try {
          const videoResponse = await fetch(videoData.videoUrl)
          if (videoResponse.ok) {
            const videoBuffer = await videoResponse.arrayBuffer()
            return new NextResponse(videoBuffer, {
              headers: {
                'Content-Type': 'video/mp4',
                'Content-Length': videoBuffer.byteLength.toString(),
                'Cache-Control': 'public, max-age=31536000, immutable',
              },
            })
          }
        } catch (error) {
          console.error('Error proxying video from local service:', error)
        }
      }
      // Redirect to external URL
      return NextResponse.redirect(videoData.videoUrl)
    }

    // Extract base64 data from data URL
    const base64Data = videoData.videoUrl.replace('data:video/mp4;base64,', '')
    const buffer = Buffer.from(base64Data, 'base64')

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Length': buffer.length.toString(),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch (error) {
    console.error('Video file serving error:', error)
    return new NextResponse('Failed to serve video', { status: 500 })
  }
}

