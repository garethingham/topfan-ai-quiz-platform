"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Crown, ArrowLeft, Clock, CheckCircle, XCircle, Play, RotateCcw, ChevronLeft, ChevronRight, Info } from "lucide-react"
import { useQuizSwipeNavigation } from "@/hooks/useSwipeGestures"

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

function QuizPlayContent() {
  const searchParams = useSearchParams()
  const [artist, setArtist] = useState<Artist | null>(null)
  const [difficulty, setDifficulty] = useState<string>('')
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [selectedOption, setSelectedOption] = useState<string | number | null>(null)
  const [timeLeft, setTimeLeft] = useState(30)
  const [totalTime, setTotalTime] = useState(0)
  const [gameState, setGameState] = useState<'loading' | 'playing' | 'finished' | 'error'>('loading')
  const [score, setScore] = useState(0)
  const [questionStartTime, setQuestionStartTime] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [swipeDirection, setSwipeDirection] = useState<string>('')

  useEffect(() => {
    const savedArtist = localStorage.getItem('selectedArtist')
    const savedDifficulty = localStorage.getItem('selectedDifficulty')

    if (savedArtist) {
      try {
        setArtist(JSON.parse(savedArtist))
      } catch (error) {
        console.error('Error parsing artist:', error)
      }
    }

    if (savedDifficulty) {
      setDifficulty(savedDifficulty)
    }

    // Get from URL params as backup
    const artistName = searchParams.get('artist')
    const difficultyParam = searchParams.get('difficulty')

    if (artistName && !artist) {
      setArtist({
        id: artistName.toLowerCase().replace(/\s+/g, '-'),
        name: artistName,
        image: null,
        genres: [],
        popularity: 75
      })
    }

    if (difficultyParam && !difficulty) {
      setDifficulty(difficultyParam)
    }
  }, [searchParams])

  useEffect(() => {
    if (artist && difficulty) {
      generateQuestions()
    }
  }, [artist, difficulty])

  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1)
        setTotalTime(totalTime + 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else if (timeLeft === 0 && gameState === 'playing') {
      handleTimeUp()
    }
  }, [timeLeft, gameState, totalTime])

  useEffect(() => {
    if (gameState === 'playing') {
      setQuestionStartTime(Date.now())
    }
  }, [currentQuestionIndex, gameState])

  const generateQuestions = async () => {
    if (!artist || !difficulty) return

    try {
      setGameState('loading')
      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          artistName: artist.name,
          difficulty: difficulty,
          questionCount: 5
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setQuestions(data.questions)
        setGameState('playing')
        setTimeLeft(30)
        setQuestionStartTime(Date.now())
      } else {
        throw new Error('Failed to generate questions')
      }
    } catch (error) {
      console.error('Error generating questions:', error)
      setGameState('error')
    }
  }

  const handleAnswer = (answer: string | number) => {
    if (isSubmitting) return

    setIsSubmitting(true)
    const currentQuestion = questions[currentQuestionIndex]
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000)
    const isCorrect = answer === currentQuestion.correctAnswer

    const newAnswer: Answer = {
      questionId: currentQuestion.id,
      selectedAnswer: answer,
      isCorrect,
      timeSpent
    }

    const newAnswers = [...answers, newAnswer]
    setAnswers(newAnswers)

    if (isCorrect) {
      const speedBonus = Math.max(0, 30 - timeSpent) * 0.5
      const questionScore = currentQuestion.points + Math.floor(speedBonus)
      setScore(score + questionScore)
    }

    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1)
        setSelectedOption(null)
        setTimeLeft(30)
        setIsSubmitting(false)
      } else {
        finishQuiz(newAnswers)
      }
    }, 1500)
  }

  const handleTimeUp = () => {
    const currentQuestion = questions[currentQuestionIndex]
    const newAnswer: Answer = {
      questionId: currentQuestion.id,
      selectedAnswer: -1, // Represents no answer
      isCorrect: false,
      timeSpent: 30
    }

    const newAnswers = [...answers, newAnswer]
    setAnswers(newAnswers)

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setSelectedOption(null)
      setTimeLeft(30)
      setShowHint(false) // Reset hint on new question
    } else {
      finishQuiz(newAnswers)
    }
  }

  // Navigation functions for swipe gestures
  const goToPrevious = () => {
    if (currentQuestionIndex > 0 && !isSubmitting) {
      // Allow going back to previous questions
      setCurrentQuestionIndex(currentQuestionIndex - 1)
      setSelectedOption(null)
      setTimeLeft(30)
      setShowHint(false)
      setSwipeDirection('prev')
      setTimeout(() => setSwipeDirection(''), 300)
    }
  }

  const goToNext = () => {
    if (currentQuestionIndex < questions.length - 1 && !isSubmitting) {
      handleTimeUp() // Move to next question (counts as timeout)
      setSwipeDirection('next')
      setTimeout(() => setSwipeDirection(''), 300)
    }
  }

  const toggleHint = () => {
    setShowHint(!showHint)
    // Haptic feedback for hint
    if ('vibrate' in navigator) {
      navigator.vibrate(30)
    }
  }

  // Set up swipe gestures
  const swipeRef = useQuizSwipeNavigation(goToPrevious, goToNext, toggleHint)

  const finishQuiz = (finalAnswers: Answer[]) => {
    const finalScore = Math.round((finalAnswers.filter(a => a.isCorrect).length / questions.length) * 100)
    const totalTimeTaken = finalAnswers.reduce((sum, answer) => sum + answer.timeSpent, 0)

    // Store results for the results page
    const quizResults = {
      artist: artist,
      difficulty: difficulty,
      questions: questions,
      answers: finalAnswers,
      score: finalScore,
      totalTime: totalTimeTaken,
      timestamp: Date.now()
    }

    localStorage.setItem('quizResults', JSON.stringify(quizResults))
    setGameState('finished')

    // Redirect to results page
    setTimeout(() => {
      window.location.href = '/quiz/results'
    }, 2000)
  }

  const restartQuiz = () => {
    setCurrentQuestionIndex(0)
    setAnswers([])
    setSelectedOption(null)
    setScore(0)
    setTotalTime(0)
    generateQuestions()
  }

  if (gameState === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <Card className="bg-black/50 border-gray-700 p-8 text-center">
          <CardContent>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto mb-4"></div>
            <h2 className="text-2xl font-bold text-white mb-2">Generating AI Questions...</h2>
            <p className="text-gray-400">Creating personalized quiz about {artist?.name}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (gameState === 'error') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <Card className="bg-black/50 border-gray-700 p-8 text-center">
          <CardContent>
            <XCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Quiz Generation Failed</h2>
            <p className="text-gray-400 mb-4">Sorry, we couldn't generate questions right now.</p>
            <div className="space-x-4">
              <Button onClick={restartQuiz} className="bg-yellow-400 text-black hover:bg-yellow-500">
                <RotateCcw className="h-4 w-4 mr-2" />
                Try Again
              </Button>
              <Link href="/">
                <Button variant="outline" className="border-gray-600 text-white hover:bg-gray-800">
                  Back to Home
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (gameState === 'finished') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <Card className="bg-black/50 border-gray-700 p-8 text-center">
          <CardContent>
            <CheckCircle className="h-12 w-12 text-green-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Quiz Complete!</h2>
            <p className="text-gray-400 mb-4">Calculating your final score...</p>
            <div className="animate-pulse text-yellow-400 text-lg">Redirecting to results...</div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100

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

          <div className="text-right">
            <p className="text-gray-400 text-sm">Current Score</p>
            <p className="text-yellow-400 font-bold text-lg">{score} pts</p>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 py-8">
        <div className="max-w-4xl mx-auto" ref={swipeRef}>
          {/* Quiz Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              {artist?.image ? (
                <img src={artist.image} alt={artist.name} className="w-16 h-16 rounded-full object-cover mr-4" />
              ) : (
                <div className="w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mr-4">
                  <Play className="h-8 w-8 text-black" />
                </div>
              )}
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-white">{artist?.name} Quiz</h1>
                <Badge className={`${difficulty === 'easy' ? 'bg-green-600' : difficulty === 'medium' ? 'bg-yellow-600' : 'bg-red-600'} text-white`}>
                  {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                </Badge>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-700 rounded-full h-2 mb-4">
              <div
                className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>

            <div className="flex justify-between text-sm text-gray-400">
              <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
          </div>

          {/* Timer & Navigation */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-4 mb-4">
              {/* Previous Question Button */}
              <Button
                onClick={goToPrevious}
                disabled={currentQuestionIndex === 0 || isSubmitting}
                variant="ghost"
                size="sm"
                className="text-gray-400 hover:text-white disabled:opacity-30"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>

              {/* Timer */}
              <div className={`inline-flex items-center px-4 py-2 rounded-full ${timeLeft <= 10 ? 'bg-red-600' : 'bg-gray-700'} text-white transition-all duration-300 ${swipeDirection === 'prev' ? 'transform -translate-x-2' : swipeDirection === 'next' ? 'transform translate-x-2' : ''}`}>
                <Clock className="h-5 w-5 mr-2" />
                <span className="font-bold text-lg">{timeLeft}s</span>
              </div>

              {/* Next Question Button */}
              <Button
                onClick={goToNext}
                disabled={currentQuestionIndex === questions.length - 1 || isSubmitting}
                variant="ghost"
                size="sm"
                className="text-gray-400 hover:text-white disabled:opacity-30"
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>

            {/* Swipe Instructions */}
            <div className="text-xs text-gray-500 mb-2">
              <span className="hidden sm:inline">← → Navigate questions • </span>
              <span>Swipe left/right to navigate • Swipe up for hint</span>
            </div>

            {/* Hint Button */}
            <Button
              onClick={toggleHint}
              variant="ghost"
              size="sm"
              className="text-blue-400 hover:text-blue-300 hover:bg-blue-400/10"
            >
              <Info className="h-4 w-4 mr-1" />
              {showHint ? 'Hide Hint' : 'Show Hint'}
            </Button>
          </div>

          {/* Question */}
          <Card className={`bg-black/50 border-gray-700 mb-8 transition-all duration-300 ${swipeDirection === 'prev' ? 'transform -translate-x-4 opacity-90' : swipeDirection === 'next' ? 'transform translate-x-4 opacity-90' : ''}`}>
            <CardHeader>
              <CardTitle className="text-white text-xl text-center">
                {currentQuestion?.question}
              </CardTitle>
              <div className="text-center">
                <Badge variant="outline" className="border-purple-400 text-purple-400">
                  {currentQuestion?.category}
                </Badge>
                <Badge className="bg-yellow-600 text-white ml-2">
                  {currentQuestion?.points} pts
                </Badge>
              </div>

              {/* Hint Display */}
              {showHint && (
                <div className="mt-4 p-3 bg-blue-900/30 border border-blue-600/30 rounded-lg">
                  <div className="flex items-start">
                    <Info className="h-4 w-4 text-blue-400 mr-2 mt-0.5 flex-shrink-0" />
                    <div className="text-blue-200 text-sm">
                      <p className="font-semibold mb-1">💡 Hint:</p>
                      <p>
                        {currentQuestion?.type === 'multiple-choice'
                          ? `This question is about ${currentQuestion?.category}. Think about what you know about ${artist?.name}'s ${currentQuestion?.category.toLowerCase()}.`
                          : `Consider what you know about ${artist?.name} to determine if this statement is true or false.`
                        }
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardHeader>
            <CardContent>
              {currentQuestion?.type === 'multiple-choice' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentQuestion.options?.map((option, index) => (
                    <Button
                      key={index}
                      onClick={() => {
                        setSelectedOption(index)
                        handleAnswer(index)
                      }}
                      disabled={isSubmitting}
                      className={`p-4 h-auto text-left justify-start ${
                        isSubmitting && selectedOption === index
                          ? index === currentQuestion.correctAnswer
                            ? 'bg-green-600 text-white'
                            : 'bg-red-600 text-white'
                          : 'bg-gray-800 text-white hover:bg-gray-700 border border-gray-600'
                      }`}
                    >
                      <span className="font-bold mr-3">{String.fromCharCode(65 + index)}.</span>
                      {option}
                    </Button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <Button
                    onClick={() => {
                      setSelectedOption(1)
                      handleAnswer(1)
                    }}
                    disabled={isSubmitting}
                    className={`p-6 text-lg ${
                      isSubmitting && selectedOption === 1
                        ? currentQuestion.correctAnswer === 1
                          ? 'bg-green-600 text-white'
                          : 'bg-red-600 text-white'
                        : 'bg-gray-800 text-white hover:bg-gray-700 border border-gray-600'
                    }`}
                  >
                    <CheckCircle className="h-6 w-6 mr-2" />
                    True
                  </Button>
                  <Button
                    onClick={() => {
                      setSelectedOption(0)
                      handleAnswer(0)
                    }}
                    disabled={isSubmitting}
                    className={`p-6 text-lg ${
                      isSubmitting && selectedOption === 0
                        ? currentQuestion.correctAnswer === 0
                          ? 'bg-green-600 text-white'
                          : 'bg-red-600 text-white'
                        : 'bg-gray-800 text-white hover:bg-gray-700 border border-gray-600'
                    }`}
                  >
                    <XCircle className="h-6 w-6 mr-2" />
                    False
                  </Button>
                </div>
              )}

              {isSubmitting && (
                <div className="text-center mt-4">
                  <p className={`text-lg font-bold ${
                    selectedOption === currentQuestion.correctAnswer ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {selectedOption === currentQuestion.correctAnswer ? 'Correct! 🎉' : 'Incorrect 😞'}
                  </p>
                  {selectedOption === currentQuestion.correctAnswer && (
                    <p className="text-yellow-400 text-sm">+{currentQuestion.points} points</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quiz Stats */}
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-black/30 rounded-lg p-4">
              <p className="text-gray-400 text-sm">Correct</p>
              <p className="text-green-400 font-bold text-lg">
                {answers.filter(a => a.isCorrect).length}/{answers.length}
              </p>
            </div>
            <div className="bg-black/30 rounded-lg p-4">
              <p className="text-gray-400 text-sm">Accuracy</p>
              <p className="text-yellow-400 font-bold text-lg">
                {answers.length > 0 ? Math.round((answers.filter(a => a.isCorrect).length / answers.length) * 100) : 0}%
              </p>
            </div>
            <div className="bg-black/30 rounded-lg p-4">
              <p className="text-gray-400 text-sm">Total Time</p>
              <p className="text-blue-400 font-bold text-lg">{totalTime}s</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function QuizPlayPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
      </div>
    }>
      <QuizPlayContent />
    </Suspense>
  )
}
