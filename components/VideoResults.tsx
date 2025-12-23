'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2 } from 'lucide-react'
import { VideoModification } from '@/components/VideoModification'

interface Video {
  videoId?: string
  renderId?: string // Keep for backward compatibility
  variant: number
  status?: string
  videoUrl?: string
  thumbnailUrl?: string
  url?: string // Keep for backward compatibility
  error?: string
}

interface VideoResultsProps {
  videos: Video[]
  script?: string
  onVideoModified?: (modifiedVideo: Video) => void
}

export function VideoResults({ videos: initialVideos, script = '', onVideoModified }: VideoResultsProps) {
  const [videos, setVideos] = useState<Video[]>(initialVideos)

  useEffect(() => {
    if (initialVideos) {
      setVideos(initialVideos)
    }
  }, [initialVideos])

  const handleModificationComplete = (modifiedVideo: Video) => {
    if (onVideoModified) {
      onVideoModified(modifiedVideo)
    } else {
      // Add the modified video to the list
      setVideos(prev => [...prev, modifiedVideo])
    }
  }

  useEffect(() => {
    if (!videos || videos.length === 0) {
      return
    }

    const videosToPoll = videos.filter(
      (v) => (v.videoId || v.renderId) &&
             !v.renderId?.startsWith('mock-') &&
             v.status !== 'completed' &&
             v.status !== 'done' &&
             v.status !== 'ready' &&
             v.status !== 'failed'
    )

    if (videosToPoll.length === 0) {
      return
    }

    const pollInterval = setInterval(async () => {
      const updatedVideos = await Promise.all(
        videos.map(async (video) => {
          if (video.status === 'completed' || video.status === 'done' || video.status === 'ready' || video.status === 'failed') {
            return video
          }

          const videoId = video.videoId || video.renderId
          if (!videoId) {
            return video
          }

          try {
            const response = await fetch(`/api/video-status/${videoId}`)
            if (response.ok) {
              const data = await response.json()
              return {
                ...video,
                status: data.status,
                videoUrl: data.url || video.videoUrl,
                thumbnailUrl: data.thumbnailUrl || video.thumbnailUrl,
                error: data.error,
              }
            } else if (response.status === 429) {
              console.log(`Rate limited for video ${videoId}, will retry...`)
              return video
            } else {
              return {
                ...video,
                status: 'failed',
                error: `API error: ${response.status}`
              }
            }
          } catch (error) {
            console.error(`Failed to poll video ${videoId}:`, error)
            return video
          }
        })
      )

      setVideos(updatedVideos)

      const allDone = updatedVideos.every(
        (v) => v.status === 'completed' || v.status === 'done' || v.status === 'ready' || v.status === 'failed'
      )
      if (allDone) {
        clearInterval(pollInterval)
      }
    }, 3000)

    return () => clearInterval(pollInterval)
  }, [videos])

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'completed':
      case 'done':
      case 'ready':
        return 'text-green-600'
      case 'failed':
        return 'text-red-600'
      case 'processing':
      case 'rendering':
        return 'text-blue-600'
      case 'queued':
        return 'text-yellow-600'
      default:
        return 'text-gray-600'
    }
  }

  const getStatusText = (status?: string) => {
    switch (status) {
      case 'completed':
      case 'done':
      case 'ready':
        return 'Ready'
      case 'failed':
        return 'Failed'
      case 'processing':
      case 'rendering':
        return 'Rendering... (~1-3 min)'
      case 'queued':
      case 'fetching':
        return 'Queued (~30 sec)'
      case 'saving':
        return 'Finalizing...'
      default:
        return status || 'Preparing...'
    }
  }

  if (!videos || videos.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Generated Videos</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500 text-center py-4">No videos generated yet.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generated Videos</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {videos
            .filter((video) => video && (video.renderId || video.videoId || video.variant))
            .map((video, index) => (
            <div
              key={video.renderId || video.videoId || `video-${index}`}
              className="border rounded-lg p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Variant {video.variant || index + 1}</h3>
                  {(video.renderId || video.videoId) && (
                    <p className="text-sm text-gray-500">
                      Render ID: {video.renderId || video.videoId}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {video.status !== 'done' && video.status !== 'completed' && video.status !== 'ready' && video.status !== 'failed' && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  <span className={`font-medium ${getStatusColor(video.status)}`}>
                    {getStatusText(video.status)}
                  </span>
                  {(video.status === 'completed' || video.status === 'done' || video.status === 'ready') && script && (
                    <VideoModification
                      renderId={video.renderId || video.videoId || ''}
                      variant={video.variant}
                      script={script}
                      onModificationComplete={handleModificationComplete}
                    />
                  )}
                </div>
              </div>

              {video.error && (
                <div className="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-800">
                  <strong>Error:</strong> {video.error}
                  {video.error.includes('rate limit') && (
                    <div className="mt-2">
                      <p>Please wait a few minutes before trying again.</p>
                    </div>
                  )}
                  {video.error.includes('API key') && (
                    <div className="mt-2">
                      <p>Check that the video service credentials and configuration are correct.</p>
                    </div>
                  )}
                </div>
              )}

              {(video.status === 'completed' || video.status === 'done' || video.status === 'ready') && (video.videoUrl || video.url) && (
                <div className="space-y-2">
                  <video
                    controls
                    className="w-full rounded-lg"
                    src={video.videoUrl || video.url}
                  >
                    Your browser does not support the video tag.
                  </video>
                  <a
                    href={video.videoUrl || video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline"
                  >
                    Open in new tab
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
