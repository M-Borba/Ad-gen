import { VideoGenerationForm } from '@/components/VideoGenerationForm'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8 pt-4">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Video Generation Studio
          </h1>
          <p className="text-lg text-gray-600">
            Create compelling LinkedIn ad videos with AI-powered scripts and designs
          </p>
        </div>
        <VideoGenerationForm />
      </div>
    </main>
  )
}

