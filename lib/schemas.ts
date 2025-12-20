import { z } from 'zod'

export const videoGenerationSchema = z.object({
  companyUrl: z.string().url('Please enter a valid URL'),
  productName: z.string().min(1, 'Product name is required'),
  centralMessage: z.string().min(1, 'Central message is required'),
  audience: z.string().min(1, 'Audience description is required'),
})

export type VideoGenerationInput = z.infer<typeof videoGenerationSchema>

export const scriptGenerationSchema = z.object({
  script: z.string().min(1, 'Script cannot be empty'),
})

export type ScriptGenerationInput = z.infer<typeof scriptGenerationSchema>

