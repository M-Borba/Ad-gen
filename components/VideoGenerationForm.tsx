'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { videoGenerationSchema, type VideoGenerationInput } from '@/lib/schemas'
import { VideoResults } from '@/components/VideoResults'

interface Video {
  videoId?: string
  renderId?: string
  variant: number
  status?: string
  videoUrl?: string
  thumbnailUrl?: string
}

export function VideoGenerationForm() {
  const [formData, setFormData] = useState<VideoGenerationInput>({
    companyUrl: 'https://superhuman.com/',
    productName: 'AI powered Email',
    centralMessage: 'SuperHuman\'s product enables you to reply to your customers faster, improving responsiveness and customer satisfaction and retention.',
    audience: 'Director or Sales, Director or Business Development, Executive Sales director, Head of Sales, VP of Sales',
  })
  const [script, setScript] = useState('')
  const [isGeneratingScript, setIsGeneratingScript] = useState(false)
  const [isGeneratingVideos, setIsGeneratingVideos] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof VideoGenerationInput, string>>>({})
  const [generatedVideos, setGeneratedVideos] = useState<Video[]>([])

  const handleInputChange = (field: keyof VideoGenerationInput, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  const handleGenerateScript = async () => {
    const result = videoGenerationSchema.safeParse(formData)
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof VideoGenerationInput, string>> = {}
      result.error.issues.forEach(issue => {
        const field = issue.path[0] as keyof VideoGenerationInput
        fieldErrors[field] = issue.message
      })
      setErrors(fieldErrors)
      return
    }

    setIsGeneratingScript(true)
    try {
      const response = await fetch('/api/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error('Failed to generate script')
      }

      const data = await response.json()
      setScript(data.script)
    } catch (error) {
      console.error('Script generation failed:', error)
      alert('Failed to generate script. Please try again.')
    } finally {
      setIsGeneratingScript(false)
    }
  }

  const handleGenerateVideos = async () => {
    if (!script.trim()) {
      alert('Please generate a script first')
      return
    }

    setIsGeneratingVideos(true)
    try {
      const response = await fetch('/api/generate-videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, script }),
      })
      console.log("response", response)
      if (!response.ok) {
        throw new Error('Failed to generate videos')
      }

      const data = await response.json()
      console.log('Videos generated:', data)
      
      if (data.videos && Array.isArray(data.videos) && data.videos.length > 0) {
        setGeneratedVideos(data.videos)
      } else {
        console.error('Invalid videos data received:', data)
        alert('Received invalid video data. Please try again.')
      }
    } catch (error) {
      console.error('Video generation failed:', error)

      // Provide more specific error messages
      let errorMessage = 'Failed to generate videos. Please try again.'
      if (error instanceof Error) {
        if (error.message.includes('SHOTSTACK_API_KEY')) {
          errorMessage = 'API key not configured. Please add your Shotstack API key to continue.'
        } else if (error.message.includes('400')) {
          errorMessage = 'Invalid request format. Please check your inputs and try again.'
        } else if (error.message.includes('429')) {
          errorMessage = 'Rate limit exceeded. Please wait a few minutes before trying again.'
        } else if (error.message.includes('500')) {
          errorMessage = 'Server error. The video service may be temporarily unavailable.'
        }
      }

      alert(errorMessage)
    } finally {
      setIsGeneratingVideos(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Company Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="companyUrl">Company URL</Label>
            <Input
              id="companyUrl"
              type="url"
              placeholder="https://example.com"
              value={formData.companyUrl}
              onChange={(e) => handleInputChange('companyUrl', e.target.value)}
              className={errors.companyUrl ? 'border-red-500' : ''}
            />
            {errors.companyUrl && (
              <p className="text-sm text-red-500 mt-1">{errors.companyUrl}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="productName">Product Name</Label>
            <Input
              id="productName"
              placeholder="Enter your product name"
              value={formData.productName}
              onChange={(e) => handleInputChange('productName', e.target.value)}
              className={errors.productName ? 'border-red-500' : ''}
            />
            {errors.productName && (
              <p className="text-sm text-red-500 mt-1">{errors.productName}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="centralMessage">Central Message</Label>
            <Textarea
              id="centralMessage"
              placeholder="What is the main message you want to convey?"
              value={formData.centralMessage}
              onChange={(e) => handleInputChange('centralMessage', e.target.value)}
              className={errors.centralMessage ? 'border-red-500' : ''}
            />
            {errors.centralMessage && (
              <p className="text-sm text-red-500 mt-1">{errors.centralMessage}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="audience">Target Audience</Label>
            <Textarea
              id="audience"
              placeholder="Describe your target audience"
              value={formData.audience}
              onChange={(e) => handleInputChange('audience', e.target.value)}
              className={errors.audience ? 'border-red-500' : ''}
            />
            {errors.audience && (
              <p className="text-sm text-red-500 mt-1">{errors.audience}</p>
            )}
          </div>

          <Button
            onClick={handleGenerateScript}
            disabled={isGeneratingScript}
            className="w-full"
          >
            {isGeneratingScript ? 'Generating Script...' : 'Generate Script'}
          </Button>
        </CardContent>
      </Card>

      {script && (
        <Card>
          <CardHeader>
            <CardTitle>Generated Script</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={script}
              onChange={(e) => setScript(e.target.value)}
              className="min-h-[200px]"
              placeholder="Edit your script here..."
            />
            <Button
              onClick={handleGenerateVideos}
              disabled={isGeneratingVideos || !script.trim()}
              className="w-full mt-4"
            >
              {isGeneratingVideos ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Generating Videos...
                </div>
              ) : (
                'Generate 1 Video'
              )}
            </Button>
            {!script.trim() && (
              <p className="text-sm text-gray-500 mt-2 text-center">
                Generate a script first to create videos
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {generatedVideos.length > 0 && (
        <VideoResults
          videos={generatedVideos}
          script={script}
          onVideoModified={(modifiedVideo) => {
            setGeneratedVideos(prev => [...prev, modifiedVideo])
          }}
        />
      )}
    </div>
  )
}

