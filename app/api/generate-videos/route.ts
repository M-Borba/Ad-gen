import { NextRequest, NextResponse } from 'next/server'
import { generateShotstackJson } from '@/services/ai'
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

    const { script, ...input } = result.data

    const videoPromises = Array.from({ length: 3 }, async (_, index) => {
      const shotstackJson = await generateShotstackJson(script, input, index)
      const renderId = await generateVideo(shotstackJson)
      return { renderId, variant: index + 1 }
    })

    const videos = await Promise.all(videoPromises)

    return NextResponse.json({
      message: 'Video generation started',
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

