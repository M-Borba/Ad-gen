import { NextRequest, NextResponse } from 'next/server'
import { generateVideo } from '@/services/video'
import { z } from 'zod'

const modifyVideoSchema = z.object({
  originalRenderId: z.string(),
  originalVariant: z.number(),
  modificationPrompt: z.string().min(1, 'Modification prompt is required'),
  originalScript: z.string().min(1, 'Original script is required')
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const result = modifyVideoSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          issues: result.error.issues,
        },
        { status: 400 }
      )
    }

    const { modificationPrompt, originalScript, originalVariant } = result.data

    // Create modified script by combining original with modification prompt
    const modifiedScript = `${originalScript}

[MODIFICATION] ${modificationPrompt}`

    // Generate new video with modified script using same variant
    const modifiedVideo = await generateVideo(modifiedScript, originalVariant - 1)

    return NextResponse.json({
      message: 'Video modification started',
      modifiedVideo: {
        ...modifiedVideo,
        originalRenderId: result.data.originalRenderId
      }
    })
  } catch (error) {
    console.error('Video modification error:', error)
    return NextResponse.json(
      { error: 'Failed to modify video' },
      { status: 500 }
    )
  }
}
