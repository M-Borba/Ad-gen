import { VideoGenerationInput } from '@/lib/schemas'
import ollama from 'ollama'

export async function generateScript(input: VideoGenerationInput): Promise<string> {
  try {
    // Try to generate script with Ollama
    const response = await Promise.race([
      ollama.generate({
        model: 'script-model',
        prompt: `Generate a compelling video ad script for LinkedIn using this information:

Product: ${input.productName}
Target Audience: ${input.audience}
Key Message: ${input.centralMessage}
Company URL: ${input.companyUrl}

Create a concise, engaging script that's perfect for a 15-20 second video ad.`,
        stream: false,
        options: {
          temperature: 0.7,
          top_p: 0.9,
          num_predict: 256
        }
      }),
      // Timeout after 50 seconds
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Ollama timeout')), 50000)
      )
    ])

    return response.response.trim()
  } catch (error) {
    console.warn('Ollama script generation failed, using template fallback:', error)

    // Fallback to template-based script
    const script = `[Hook] Are you tired of inefficient workflows?

[Product Intro] Introducing ${input.productName} - the solution that transforms how ${input.audience} work.

[Value Prop] ${input.centralMessage}

[CTA] Visit ${input.companyUrl} today and revolutionize your productivity.`

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000))

    return script
  }
}

