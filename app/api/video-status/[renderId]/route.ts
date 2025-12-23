import { NextRequest, NextResponse } from 'next/server'
import { getVideoStatus } from '@/services/video'

export async function GET(
  request: NextRequest,
  { params }: { params: { renderId: string } }
) {
  try {
    const { renderId } = params

    if (!renderId) {
      return NextResponse.json(
        { error: 'Video ID is required' },
        { status: 400 }
      )
    }

    const status = await getVideoStatus(renderId)

    return NextResponse.json({
      status: status.status,
      url: status.url,
      thumbnailUrl: null,
      error: status.error,
    })
  } catch (error) {
    console.error('Video status check error:', error)
    return NextResponse.json(
      { error: 'Failed to check video status', status: 'queued' },
      { status: 500 }
    )
  }
}
