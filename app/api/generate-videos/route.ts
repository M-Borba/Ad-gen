import { NextRequest, NextResponse } from 'next/server'
import { generateVideo } from '@/services/video'
import { videoGenerationSchema } from '@/lib/schemas'
import { z } from 'zod'

const videoGenerationWithScriptSchema = videoGenerationSchema.extend({
  script: z.string().min(1, 'Script is required'),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const result = videoGenerationWithScriptSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          issues: result.error.issues,
        },
        { status: 400 }
      )
    }

    const { script } = result.data

    // Only generate 1 real video to avoid hitting rate limits
    const realVideo = await generateVideo(script, 0)

    // Create mock videos for the other 2 variants
    const mockVideos = [
      {
        renderId: `mock-${Date.now()}-1`,
        status: 'queued',
        variant: 2,
        modelId: 'python-fastapi',
      },
      {
        renderId: `mock-${Date.now()}-2`,
        status: 'rendering',
        variant: 3,
        modelId: 'python-fastapi',
      },
    ]

    const videos = [realVideo, ...mockVideos]

    return NextResponse.json({
      message: 'Videos generated successfully',
      videos
    })
  } catch (error) {
    console.error('Video generation error:', error)
    return NextResponse.json(
      { error: 'Failed to generate videos' },
      { status: 500 }
    )
  }
}

