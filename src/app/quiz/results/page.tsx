"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Crown, ArrowLeft, Trophy, Star, Clock, Target, Play, Share, RotateCcw } from "lucide-react"

interface QuizQuestion {
  id: number
  question: string
  type: 'multiple-choice' | 'true-false'
  options?: string[]
  correctAnswer: string | number
  difficulty: string
  points: number
  category: string
}

interface Artist {
  id: string
  name: string
  image: string | null
  genres: string[]
  popularity: number
}

interface Answer {
  questionId: number
  selectedAnswer: string | number
  isCorrect: boolean
  timeSpent: number
}

interface QuizResults {
  artist: Artist
  difficulty: string
  questions: QuizQuestion[]
  answers: Answer[]
  score: number
  totalTime: number
  timestamp: number
}

export default function QuizResultsPage() {
  const [results, setResults] = useState<QuizResults | null>(null)
  const [isSubmittingScore, setIsSubmittingScore] = useState(false)
  const [scoreSubmitted, setScoreSubmitted] = useState(false)
  const [userRank, setUserRank] = useState<number | null>(null)
  const [showDetailedResults, setShowDetailedResults] = useState(false)

  useEffect(() => {
    const savedResults = localStorage.getItem('quizResults')
    if (savedResults) {
      try {
        const parsedResults = JSON.parse(savedResults)
        setResults(parsedResults)

        // Auto-submit score if user is logged in
        const username = localStorage.getItem('username')
        if (username && !scoreSubmitted) {
          submitScore(parsedResults, username)
        }
      } catch (error) {
        console.error('Error parsing quiz results:', error)
      }
    }
  }, [])

  const submitScore = async (quizResults: QuizResults, username: string) => {
    setIsSubmittingScore(true)

    try {
      const response = await fetch('/api/leaderboard/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          artistName: quizResults.artist.name,
          score: quizResults.score,
          totalQuestions: quizResults.questions.length,
          difficulty: quizResults.difficulty,
          timeTaken: quizResults.totalTime
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setUserRank(data.data.userRank)
        setScoreSubmitted(true)
        console.log('Score submitted successfully:', data)
      } else {
        console.error('Failed to submit score')
      }
    } catch (error) {
      console.error('Error submitting score:', error)
    } finally {
      setIsSubmittingScore(false)
    }
  }

  const retakeQuiz = () => {
    if (results) {
      localStorage.setItem('selectedArtist', JSON.stringify(results.artist))
      localStorage.setItem('selectedDifficulty', results.difficulty)
      window.location.href = '/quiz/play'
    }
  }

  const shareResults = () => {
    if (results && navigator.share) {
      navigator.share({
        title: 'Top Fan AI Quiz Results',
        text: `I scored ${results.score}% on the ${results.artist.name} quiz! Can you beat my score?`,
        url: window.location.origin
      })
    } else {
      // Fallback for browsers without Web Share API
      const text = `I scored ${results?.score}% on the ${results?.artist.name} quiz on Top Fan AI! Can you beat my score? ${window.location.origin}`
      navigator.clipboard.writeText(text)
      alert('Results copied to clipboard!')
    }
  }

  if (!results) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <Card className="bg-black/50 border-gray-700 p-8 text-center">
          <CardContent>
            <h2 className="text-2xl font-bold text-white mb-4">No Quiz Results Found</h2>
            <p className="text-gray-400 mb-6">Take a quiz first to see your results here.</p>
            <Link href="/">
              <Button className="bg-yellow-400 text-black hover:bg-yellow-500">
                <Play className="h-4 w-4 mr-2" />
                Take a Quiz
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const correctAnswers = results.answers.filter(a => a.isCorrect).length
  const accuracy = Math.round((correctAnswers / results.questions.length) * 100)
  const averageTimePerQuestion = Math.round(results.totalTime / results.questions.length)

  // Performance rating
  const getPerformanceRating = (score: number) => {
    if (score >= 90) return { text: 'Legendary Fan! 🏆', color: 'text-yellow-400', bg: 'bg-yellow-600' }
    if (score >= 80) return { text: 'Super Fan! ⭐', color: 'text-blue-400', bg: 'bg-blue-600' }
    if (score >= 70) return { text: 'True Fan! 🎵', color: 'text-green-400', bg: 'bg-green-600' }
    if (score >= 60) return { text: 'Music Lover 🎶', color: 'text-purple-400', bg: 'bg-purple-600' }
    return { text: 'Keep Learning! 📚', color: 'text-gray-400', bg: 'bg-gray-600' }
  }

  const rating = getPerformanceRating(results.score)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="px-4 md:px-6 py-4 border-b border-gray-700">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <Link href="/" className="flex items-center text-white hover:text-yellow-400">
            <ArrowLeft className="h-4 w-4 mr-2" />
            <Crown className="h-5 w-5 md:h-6 md:w-6 mr-2" />
            <span className="text-lg md:text-xl font-bold">Top Fan AI</span>
          </Link>
        </div>
      </div>

      <div className="px-4 md:px-6 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Results Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-6">
              {results.artist.image ? (
                <img src={results.artist.image} alt={results.artist.name} className="w-20 h-20 rounded-full object-cover mr-4" />
              ) : (
                <div className="w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mr-4">
                  <Trophy className="h-10 w-10 text-black" />
                </div>
              )}
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Quiz Complete!</h1>
                <p className="text-xl text-gray-300">{results.artist.name} • {results.difficulty.charAt(0).toUpperCase() + results.difficulty.slice(1)}</p>
              </div>
            </div>

            {/* Score Display */}
            <div className="relative mb-6">
              <div className="w-32 h-32 mx-auto rounded-full border-8 border-gray-700 flex items-center justify-center relative">
                <div className={`absolute inset-0 rounded-full border-8 ${rating.bg} opacity-20`}></div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-white">{results.score}%</div>
                  <div className="text-sm text-gray-400">Final Score</div>
                </div>
              </div>
            </div>

            {/* Performance Badge */}
            <Badge className={`${rating.bg} text-white text-lg px-4 py-2 mb-4`}>
              {rating.text}
            </Badge>

            {scoreSubmitted && userRank && (
              <div className="mt-4">
                <p className="text-yellow-400 font-bold">Global Rank: #{userRank}</p>
                <p className="text-gray-400 text-sm">Your score has been added to the leaderboard!</p>
              </div>
            )}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="bg-black/50 border-gray-700 text-center">
              <CardContent className="pt-4">
                <Target className="h-8 w-8 text-green-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{correctAnswers}/{results.questions.length}</p>
                <p className="text-gray-400 text-sm">Correct</p>
              </CardContent>
            </Card>

            <Card className="bg-black/50 border-gray-700 text-center">
              <CardContent className="pt-4">
                <Star className="h-8 w-8 text-yellow-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{accuracy}%</p>
                <p className="text-gray-400 text-sm">Accuracy</p>
              </CardContent>
            </Card>

            <Card className="bg-black/50 border-gray-700 text-center">
              <CardContent className="pt-4">
                <Clock className="h-8 w-8 text-blue-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{results.totalTime}s</p>
                <p className="text-gray-400 text-sm">Total Time</p>
              </CardContent>
            </Card>

            <Card className="bg-black/50 border-gray-700 text-center">
              <CardContent className="pt-4">
                <Trophy className="h-8 w-8 text-purple-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{averageTimePerQuestion}s</p>
                <p className="text-gray-400 text-sm">Avg/Question</p>
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Button onClick={retakeQuiz} className="bg-yellow-400 text-black hover:bg-yellow-500 px-6">
              <RotateCcw className="h-4 w-4 mr-2" />
              Retake Quiz
            </Button>

            <Button onClick={shareResults} variant="outline" className="border-purple-400 text-purple-400 hover:bg-purple-400 hover:text-white px-6">
              <Share className="h-4 w-4 mr-2" />
              Share Results
            </Button>

            <Link href="/leaderboard">
              <Button variant="outline" className="border-green-400 text-green-400 hover:bg-green-400 hover:text-white px-6">
                <Trophy className="h-4 w-4 mr-2" />
                View Leaderboard
              </Button>
            </Link>

            <Link href="/">
              <Button variant="outline" className="border-gray-600 text-white hover:bg-gray-800 px-6">
                <Play className="h-4 w-4 mr-2" />
                New Quiz
              </Button>
            </Link>
          </div>

          {/* Detailed Results */}
          <Card className="bg-black/50 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center justify-between">
                <span>Question Review</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowDetailedResults(!showDetailedResults)}
                  className="text-yellow-400 hover:text-yellow-300"
                >
                  {showDetailedResults ? 'Hide Details' : 'Show Details'}
                </Button>
              </CardTitle>
            </CardHeader>
            {showDetailedResults && (
              <CardContent>
                <div className="space-y-4">
                  {results.questions.map((question, index) => {
                    const answer = results.answers.find(a => a.questionId === question.id)
                    const isCorrect = answer?.isCorrect ?? false

                    return (
                      <div key={question.id} className={`border rounded-lg p-4 ${isCorrect ? 'border-green-400 bg-green-400/10' : 'border-red-400 bg-red-400/10'}`}>
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-white font-semibold">Q{index + 1}: {question.question}</h3>
                          <Badge className={`${isCorrect ? 'bg-green-600' : 'bg-red-600'} text-white`}>
                            {isCorrect ? 'Correct' : 'Incorrect'}
                          </Badge>
                        </div>

                        <div className="text-sm text-gray-400 mb-2">
                          Category: {question.category} • {question.points} points • {answer?.timeSpent}s
                        </div>

                        {question.type === 'multiple-choice' && question.options && (
                          <div className="space-y-1">
                            {question.options.map((option, optionIndex) => (
                              <div
                                key={optionIndex}
                                className={`p-2 rounded text-sm ${
                                  optionIndex === question.correctAnswer
                                    ? 'bg-green-600 text-white'
                                    : optionIndex === answer?.selectedAnswer
                                      ? 'bg-red-600 text-white'
                                      : 'bg-gray-700 text-gray-300'
                                }`}
                              >
                                {String.fromCharCode(65 + optionIndex)}. {option}
                                {optionIndex === question.correctAnswer && ' ✓'}
                                {optionIndex === answer?.selectedAnswer && optionIndex !== question.correctAnswer && ' ✗'}
                              </div>
                            ))}
                          </div>
                        )}

                        {question.type === 'true-false' && (
                          <div className="flex space-x-2">
                            <div className={`p-2 rounded text-sm flex-1 text-center ${
                              question.correctAnswer === 1 ? 'bg-green-600 text-white' :
                              answer?.selectedAnswer === 1 ? 'bg-red-600 text-white' : 'bg-gray-700 text-gray-300'
                            }`}>
                              True {question.correctAnswer === 1 && '✓'} {answer?.selectedAnswer === 1 && question.correctAnswer !== 1 && '✗'}
                            </div>
                            <div className={`p-2 rounded text-sm flex-1 text-center ${
                              question.correctAnswer === 0 ? 'bg-green-600 text-white' :
                              answer?.selectedAnswer === 0 ? 'bg-red-600 text-white' : 'bg-gray-700 text-gray-300'
                            }`}>
                              False {question.correctAnswer === 0 && '✓'} {answer?.selectedAnswer === 0 && question.correctAnswer !== 0 && '✗'}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            )}
          </Card>

          {isSubmittingScore && (
            <div className="text-center mt-6">
              <div className="inline-flex items-center px-4 py-2 bg-yellow-600 text-white rounded-lg">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Submitting score to leaderboard...
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
