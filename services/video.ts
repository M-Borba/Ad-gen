const SHOTSTACK_API_KEY = process.env.SHOTSTACK_API_KEY || 'gsEzEIDLFzS90JrYo102DLydrQIRmp1chCGHhUqc'
const SHOTSTACK_API_URL = 'https://api.shotstack.io/edit/stage'

export async function generateVideo(shotstackJson: any): Promise<string> {
  const response = await fetch(`${SHOTSTACK_API_URL}/render`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': SHOTSTACK_API_KEY,
    },
    body: JSON.stringify(shotstackJson),
  })

  if (!response.ok) {
    const errorText = await response.text()
    console.error('Shotstack API error:', errorText)
    throw new Error(`Failed to submit video render job: ${response.status}`)
  }

  const data = await response.json()
  
  if (!data.success || !data.response?.id) {
    throw new Error('Invalid response from Shotstack API')
  }

  return data.response.id
}

export async function getVideoStatus(renderId: string): Promise<any> {
  const response = await fetch(`${SHOTSTACK_API_URL}/render/${renderId}`, {
    headers: {
      'x-api-key': SHOTSTACK_API_KEY,
    },
  })

  if (!response.ok) {
    throw new Error('Failed to get video status')
  }

  const data = await response.json()
  return data.response
}

