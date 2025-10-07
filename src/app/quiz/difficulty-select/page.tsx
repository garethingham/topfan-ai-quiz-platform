"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Crown, ArrowLeft, Music, Clock, Star, Target, Zap, Trophy } from "lucide-react"

interface Artist {
  id: string
  name: string
  image: string | null
  genres: string[]
  popularity: number
}

function DifficultySelectContent() {
  const searchParams = useSearchParams()
  const [artist, setArtist] = useState<Artist | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedArtist = localStorage.getItem('selectedArtist')
    if (savedArtist) {
      try {
        setArtist(JSON.parse(savedArtist))
        setLoading(false)
        return
      } catch (error) {
        console.error('Error parsing saved artist:', error)
      }
    }

    const artistName = searchParams.get('artistName')
    if (artistName) {
      setArtist({
        id: artistName.toLowerCase().replace(/\s+/g, '-'),
        name: artistName,
        image: null,
        genres: [],
        popularity: 75
      })
    }
    setLoading(false)
  }, [searchParams])

  const difficulties = [
    {
      id: 'easy',
      name: 'Easy',
      description: 'Popular songs and basic info',
      icon: <Star className="h-8 w-8 text-green-400" />,
      questions: 10,
      timeLimit: 30,
      points: 100
    },
    {
      id: 'medium',
      name: 'Medium',
      description: 'Album tracks and career details',
      icon: <Target className="h-8 w-8 text-yellow-400" />,
      questions: 15,
      timeLimit: 25,
      points: 200
    },
    {
      id: 'hard',
      name: 'Hard',
      description: 'Deep cuts and trivia',
      icon: <Zap className="h-8 w-8 text-red-400" />,
      questions: 20,
      timeLimit: 20,
      points: 300
    }
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto mb-4" />
          <p className="text-white">Loading quiz...</p>
        </div>
      </div>
    )
  }

  if (!artist) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <Card className="bg-black/50 border-gray-700 text-center p-8">
          <CardContent>
            <h2 className="text-2xl font-bold text-white mb-4">Artist Not Found</h2>
            <p className="text-gray-400 mb-6">Please select an artist to start the quiz</p>
            <Link href="/"><Button className="bg-yellow-400 text-black hover:bg-yellow-500">Back to Home</Button></Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="px-4 md:px-6 py-4 border-b border-gray-700">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/" className="flex items-center text-white hover:text-yellow-400">
            <ArrowLeft className="h-4 w-4 mr-2" />
            <Crown className="h-5 w-5 md:h-6 md:w-6 mr-2" />
            <span className="text-lg md:text-xl font-bold">Top Fan AI</span>
          </Link>
        </div>
      </div>

      <div className="px-4 md:px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-6">
              {artist.image ? (
                <img src={artist.image} alt={artist.name} className="w-32 h-32 rounded-full object-cover border-4 border-yellow-400" />
              ) : (
                <div className="w-32 h-32 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                  <Music className="h-16 w-16 text-black" />
                </div>
              )}
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">{artist.name}</h1>
            <p className="text-xl text-gray-300 mb-2">Ready to prove you're a top fan?</p>
            <p className="text-yellow-400 font-bold">Choose your difficulty level!</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {difficulties.map((difficulty) => (
              <Card key={difficulty.id} className="bg-black/50 border-2 border-gray-600 hover:border-yellow-400 hover:bg-black/70 transition-all">
                <CardHeader className="text-center">
                  <div className="flex justify-center mb-4">{difficulty.icon}</div>
                  <CardTitle className="text-2xl text-white">{difficulty.name}</CardTitle>
                  <p className="text-gray-400">{difficulty.description}</p>
                </CardHeader>

                <CardContent className="text-center space-y-4">
                  <div className="space-y-2 text-sm text-gray-300">
                    <div className="flex items-center justify-center">
                      <Trophy className="h-4 w-4 mr-2 text-yellow-400" />
                      <span>{difficulty.questions} Questions</span>
                    </div>
                    <div className="flex items-center justify-center">
                      <Clock className="h-4 w-4 mr-2 text-blue-400" />
                      <span>{difficulty.timeLimit}s per question</span>
                    </div>
                    <div className="flex items-center justify-center">
                      <Star className="h-4 w-4 mr-2 text-purple-400" />
                      <span>Up to {difficulty.points} points</span>
                    </div>
                  </div>

                  <Link href={`/quiz/play?artist=${encodeURIComponent(artist.name)}&difficulty=${difficulty.id}`}>
                    <Button
                      className="w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold py-3"
                      onClick={() => {
                        // Store difficulty in localStorage for quiz play page
                        localStorage.setItem('selectedDifficulty', difficulty.id)
                        // Store updated artist data
                        localStorage.setItem('selectedArtist', JSON.stringify(artist))
                      }}
                    >
                      Start {difficulty.name} Quiz
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function DifficultySelectPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto mb-4" />
          <p className="text-white">Loading quiz...</p>
        </div>
      </div>
    }>
      <DifficultySelectContent />
    </Suspense>
  )
}
