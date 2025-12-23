import { VideoGenerationInput } from '@/lib/schemas'

export async function generateScript(input: VideoGenerationInput): Promise<string> {
  // Better script structure using all form fields
  const script = `[Hook] Are you tired of inefficient workflows?

[Product Intro] Introducing ${input.productName} - the solution that transforms how ${input.audience} work.

[Value Prop] ${input.centralMessage}

[CTA] Visit ${input.companyUrl} today and revolutionize your productivity.`

  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000))

  return script
}

export async function generateShotstackJson(script: string, input: VideoGenerationInput, variant: number): Promise<any> {
  const variants = [
    { background: '#1e40af', font: 'Montserrat ExtraBold', alignment: 'center' },
    { background: '#059669', font: 'Open Sans Bold', alignment: 'left' },
    { background: '#dc2626', font: 'Roboto Bold', alignment: 'right' },
  ]

  const style = variants[variant % variants.length]

  const lines = script.split('\n').filter(line => line.trim())
  const totalDuration = Math.max(15, lines.length * 3)
  const durationPerLine = totalDuration / lines.length

  const clips = lines.map((line, index) => ({
    asset: {
      type: 'text',
      text: line.trim(),
      font: {
        family: style.font,
        color: '#ffffff',
        size: 48
      },
      alignment: {
        horizontal: style.alignment,
        vertical: 'center'
      }
    },
    start: index * durationPerLine,
    length: durationPerLine,
    transition: {
      in: 'fade',
      out: 'fade'
    }
  }))

  return {
    timeline: {
      background: style.background,
      tracks: [
        {
          clips
        }
      ]
    },
    output: {
      format: 'mp4',
      size: {
        width: 1920,
        height: 1080
      }
    }
  }
}

