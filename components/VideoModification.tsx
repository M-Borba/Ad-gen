'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

interface VideoModificationProps {
  renderId: string
  variant: number
  script: string
  onModificationComplete: (modifiedVideo: any) => void
}

export function VideoModification({
  renderId,
  variant,
  script,
  onModificationComplete
}: VideoModificationProps) {
  const [modificationPrompt, setModificationPrompt] = useState('')
  const [isModifying, setIsModifying] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const handleModify = async () => {
    if (!modificationPrompt.trim()) return

    setIsModifying(true)
    try {
      const response = await fetch('/api/modify-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalRenderId: renderId,
          originalVariant: variant,
          modificationPrompt: modificationPrompt.trim(),
          originalScript: script
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to modify video')
      }

      const data = await response.json()
      onModificationComplete(data.modifiedVideo)
      setIsOpen(false)
      setModificationPrompt('')
    } catch (error) {
      console.error('Video modification failed:', error)
      alert('Failed to modify video. Please try again.')
    } finally {
      setIsModifying(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Modify Video
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Modify Video Variant {variant}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="modification">Modification Prompt</Label>
            <Textarea
              id="modification"
              placeholder="Describe how you want to modify this video (e.g., 'Make it more energetic', 'Change the tone to be more professional', 'Add more emphasis on the product benefits')"
              value={modificationPrompt}
              onChange={(e) => setModificationPrompt(e.target.value)}
              className="mt-2"
              rows={4}
            />
            <p className="text-sm text-gray-500 mt-2">
              This will create a new video variant with your modifications.
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isModifying}
            >
              Cancel
            </Button>
            <Button
              onClick={handleModify}
              disabled={!modificationPrompt.trim() || isModifying}
            >
              {isModifying ? 'Creating...' : 'Create Modified Video'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
