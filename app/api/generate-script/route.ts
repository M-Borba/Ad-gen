import { NextRequest, NextResponse } from 'next/server'
import { generateScript } from '@/services/ai'
import { videoGenerationSchema } from '@/lib/schemas'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const result = videoGenerationSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          issues: result.error.issues,
        },
        { status: 400 }
      )
    }

    const script = await generateScript(result.data)

    return NextResponse.json({ script })
  } catch (error) {
    console.error('Script generation error:', error)
    return NextResponse.json(
      { error: 'Failed to generate script' },
      { status: 500 }
    )
  }
}

