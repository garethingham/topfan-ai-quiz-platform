import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Quiz result cache for better performance
const quizCache = new Map<string, { data: any; timestamp: number }>()
const QUIZ_CACHE_DURATION = 10 * 60 * 1000 // 10 minutes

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

interface QuizGenerationRequest {
  artistName: string
  difficulty: 'easy' | 'medium' | 'hard'
  questionCount?: number
  categories?: string[]
}

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
})

// Fallback questions for when AI is unavailable
const generateFallbackQuestions = (artistName: string, difficulty: string): QuizQuestion[] => {
  const basePoints = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 15 : 20

  return [
    {
      id: 1,
      question: `What genre is ${artistName} primarily known for?`,
      type: 'multiple-choice',
      options: ['Pop', 'Rock', 'Hip-Hop', 'Country'],
      correctAnswer: 0,
      difficulty,
      points: basePoints,
      category: 'Genre & Style'
    },
    {
      id: 2,
      question: `${artistName} has won multiple Grammy Awards.`,
      type: 'true-false',
      correctAnswer: 1,
      difficulty,
      points: basePoints,
      category: 'Awards & Recognition'
    },
    {
      id: 3,
      question: `Which decade did ${artistName} start their music career?`,
      type: 'multiple-choice',
      options: ['1990s', '2000s', '2010s', '2020s'],
      correctAnswer: 1,
      difficulty,
      points: basePoints,
      category: 'Career History'
    },
    {
      id: 4,
      question: `${artistName} is known for frequently collaborating with other artists.`,
      type: 'true-false',
      correctAnswer: 1,
      difficulty,
      points: basePoints,
      category: 'Collaborations'
    },
    {
      id: 5,
      question: `What is one of ${artistName}'s most popular songs?`,
      type: 'multiple-choice',
      options: ['Hit Song A', 'Hit Song B', 'Hit Song C', 'Hit Song D'],
      correctAnswer: 0,
      difficulty,
      points: basePoints,
      category: 'Popular Songs'
    }
  ]
}

const generateAIQuestions = async (artistName: string, difficulty: string, questionCount: number): Promise<QuizQuestion[]> => {
  try {
    const prompt = `Generate ${questionCount} music quiz questions about ${artistName}.
    Difficulty: ${difficulty}

    Requirements:
    - Mix of multiple-choice (4 options) and true/false questions
    - Cover different categories: Biography, Career, Songs, Albums, Awards, Style, Collaborations
    - Questions should be factual and verifiable
    - Difficulty should match the ${difficulty} level
    - Include point values (Easy: 10-15, Medium: 15-20, Hard: 20-25)

    Return ONLY a valid JSON array with this exact format:
    [
      {
        "id": 1,
        "question": "Question text?",
        "type": "multiple-choice",
        "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
        "correctAnswer": 0,
        "difficulty": "${difficulty}",
        "points": 15,
        "category": "Biography"
      },
      {
        "id": 2,
        "question": "True/false question?",
        "type": "true-false",
        "correctAnswer": 1,
        "difficulty": "${difficulty}",
        "points": 15,
        "category": "Career"
      }
    ]`

    const response = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 2000,
      temperature: 0.7,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    })

    const content = response.content[0]
    if (content.type === 'text') {
      const jsonText = content.text.trim()
      // Extract JSON from response (remove any markdown formatting)
      const jsonMatch = jsonText.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        const questions = JSON.parse(jsonMatch[0])
        return questions.map((q: any, index: number) => ({
          ...q,
          id: index + 1
        }))
      }
    }

    throw new Error('Invalid AI response format')
  } catch (error) {
    console.error('AI question generation failed:', error)
    throw error
  }
}

// Quiz cache helper functions
function getCachedQuiz(key: string) {
  const cached = quizCache.get(key)
  if (cached && Date.now() - cached.timestamp < QUIZ_CACHE_DURATION) {
    return cached.data
  }
  return null
}

function setCachedQuiz(key: string, data: any) {
  quizCache.set(key, { data, timestamp: Date.now() })
  // Clean up old cache entries
  if (quizCache.size > 50) {
    const oldestKey = quizCache.keys().next().value
    quizCache.delete(oldestKey)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: QuizGenerationRequest = await request.json()
    const { artistName, difficulty, questionCount = 5 } = body

    if (!artistName || !difficulty) {
      return NextResponse.json(
        { error: 'Artist name and difficulty are required' },
        { status: 400 }
      )
    }

    // Check cache first for better performance (10 minute cache)
    const cacheKey = `quiz:${artistName.toLowerCase()}:${difficulty}:${questionCount}`
    const cachedQuiz = getCachedQuiz(cacheKey)
    if (cachedQuiz) {
      return NextResponse.json({
        ...cachedQuiz,
        source: cachedQuiz.source + '-cached',
        message: `${cachedQuiz.message} (cached)`
      })
    }

    let questions: QuizQuestion[]

    // Try AI generation first
    if (process.env.ANTHROPIC_API_KEY) {
      try {
        questions = await generateAIQuestions(artistName, difficulty, questionCount)

        const aiResponse = {
          success: true,
          questions,
          totalQuestions: questions.length,
          artistName,
          difficulty,
          source: 'ai-generated',
          message: `Generated ${questions.length} AI-powered questions about ${artistName}`
        }

        // Cache the AI-generated quiz
        setCachedQuiz(cacheKey, aiResponse)

        return NextResponse.json(aiResponse)
      } catch (aiError) {
        console.error('AI generation failed, using fallback:', aiError)
      }
    }

    // Fallback to pre-generated questions
    questions = generateFallbackQuestions(artistName, difficulty).slice(0, questionCount)

    const fallbackResponse = {
      success: true,
      questions,
      totalQuestions: questions.length,
      artistName,
      difficulty,
      source: 'fallback',
      message: `Generated ${questions.length} questions about ${artistName} (using fallback system)`
    }

    // Cache the fallback quiz too
    setCachedQuiz(cacheKey, fallbackResponse)

    return NextResponse.json(fallbackResponse)

  } catch (error) {
    console.error('Quiz generation error:', error)
    return NextResponse.json(
      {
        error: 'Failed to generate quiz questions',
        message: 'Please try again later'
      },
      { status: 500 }
    )
  }
}
