import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface LeaderboardEntry {
  id: string
  username: string
  artistName: string
  score: number
  totalQuestions: number
  difficulty: string
  timeTaken: number
  timestamp: number
  accuracy: number
  rank: number
}

// Mock leaderboard data (same as in submit route for consistency)
let leaderboardData: LeaderboardEntry[] = [
  {
    id: '1',
    username: 'MusicFan2024',
    artistName: 'Taylor Swift',
    score: 95,
    totalQuestions: 5,
    difficulty: 'hard',
    timeTaken: 45,
    timestamp: Date.now() - 3600000,
    accuracy: 95,
    rank: 1
  },
  {
    id: '2',
    username: 'SwiftieForever',
    artistName: 'Taylor Swift',
    score: 90,
    totalQuestions: 5,
    difficulty: 'medium',
    timeTaken: 38,
    timestamp: Date.now() - 7200000,
    accuracy: 90,
    rank: 2
  },
  {
    id: '3',
    username: 'PopMaster',
    artistName: 'Billie Eilish',
    score: 88,
    totalQuestions: 5,
    difficulty: 'hard',
    timeTaken: 52,
    timestamp: Date.now() - 10800000,
    accuracy: 88,
    rank: 3
  },
  {
    id: '4',
    username: 'MelodyQueen',
    artistName: 'The Weeknd',
    score: 85,
    totalQuestions: 5,
    difficulty: 'medium',
    timeTaken: 41,
    timestamp: Date.now() - 14400000,
    accuracy: 85,
    rank: 4
  },
  {
    id: '5',
    username: 'RhythmKing',
    artistName: 'Drake',
    score: 82,
    totalQuestions: 5,
    difficulty: 'easy',
    timeTaken: 35,
    timestamp: Date.now() - 18000000,
    accuracy: 82,
    rank: 5
  },
  {
    id: '6',
    username: 'VibeMaster',
    artistName: 'Bad Bunny',
    score: 80,
    totalQuestions: 5,
    difficulty: 'medium',
    timeTaken: 48,
    timestamp: Date.now() - 21600000,
    accuracy: 80,
    rank: 6
  },
  {
    id: '7',
    username: 'SongBird',
    artistName: 'Dua Lipa',
    score: 78,
    totalQuestions: 5,
    difficulty: 'easy',
    timeTaken: 32,
    timestamp: Date.now() - 25200000,
    accuracy: 78,
    rank: 7
  },
  {
    id: '8',
    username: 'BeatDrop',
    artistName: 'The Weeknd',
    score: 75,
    totalQuestions: 5,
    difficulty: 'hard',
    timeTaken: 55,
    timestamp: Date.now() - 28800000,
    accuracy: 75,
    rank: 8
  },
  {
    id: '9',
    username: 'HitMaker',
    artistName: 'Drake',
    score: 72,
    totalQuestions: 5,
    difficulty: 'medium',
    timeTaken: 43,
    timestamp: Date.now() - 32400000,
    accuracy: 72,
    rank: 9
  },
  {
    id: '10',
    username: 'TuneTester',
    artistName: 'Taylor Swift',
    score: 70,
    totalQuestions: 5,
    difficulty: 'easy',
    timeTaken: 29,
    timestamp: Date.now() - 36000000,
    accuracy: 70,
    rank: 10
  }
]

function formatTimeAgo(timestamp: number): string {
  const now = Date.now()
  const diff = now - timestamp
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
  return 'Just now'
}

function getDifficultyColor(difficulty: string): string {
  switch (difficulty) {
    case 'easy': return 'text-green-400'
    case 'medium': return 'text-yellow-400'
    case 'hard': return 'text-red-400'
    default: return 'text-gray-400'
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get('limit') || '50')
    const artist = searchParams.get('artist')
    const difficulty = searchParams.get('difficulty')
    const timeframe = searchParams.get('timeframe') || 'all' // all, today, week, month

    let filteredData = [...leaderboardData]

    // Filter by artist
    if (artist && artist !== 'all') {
      filteredData = filteredData.filter(entry =>
        entry.artistName.toLowerCase().includes(artist.toLowerCase())
      )
    }

    // Filter by difficulty
    if (difficulty && difficulty !== 'all') {
      filteredData = filteredData.filter(entry => entry.difficulty === difficulty)
    }

    // Filter by timeframe
    const now = Date.now()
    switch (timeframe) {
      case 'today':
        filteredData = filteredData.filter(entry => now - entry.timestamp < 24 * 60 * 60 * 1000)
        break
      case 'week':
        filteredData = filteredData.filter(entry => now - entry.timestamp < 7 * 24 * 60 * 60 * 1000)
        break
      case 'month':
        filteredData = filteredData.filter(entry => now - entry.timestamp < 30 * 24 * 60 * 60 * 1000)
        break
    }

    // Sort by score (descending), then by time taken (ascending)
    filteredData.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      return a.timeTaken - b.timeTaken
    })

    // Re-assign ranks for filtered results
    filteredData.forEach((entry, index) => {
      entry.rank = index + 1
    })

    // Limit results
    const paginatedData = filteredData.slice(0, limit)

    // Format for display
    const formattedLeaderboard = paginatedData.map(entry => ({
      ...entry,
      timeAgo: formatTimeAgo(entry.timestamp),
      difficultyColor: getDifficultyColor(entry.difficulty),
      scorePercentage: `${entry.score}%`,
      timeTakenFormatted: `${entry.timeTaken}s`
    }))

    // Get statistics
    const stats = {
      totalEntries: filteredData.length,
      averageScore: filteredData.length > 0
        ? Math.round(filteredData.reduce((sum, entry) => sum + entry.score, 0) / filteredData.length)
        : 0,
      topScore: filteredData.length > 0 ? Math.max(...filteredData.map(entry => entry.score)) : 0,
      uniquePlayers: new Set(filteredData.map(entry => entry.username)).size,
      popularArtists: getPopularArtists(filteredData)
    }

    return NextResponse.json({
      success: true,
      leaderboard: formattedLeaderboard,
      stats,
      filters: {
        artist: artist || 'all',
        difficulty: difficulty || 'all',
        timeframe,
        limit
      },
      message: `Retrieved ${formattedLeaderboard.length} leaderboard entries`
    })

  } catch (error) {
    console.error('Leaderboard retrieval error:', error)
    return NextResponse.json(
      {
        error: 'Failed to retrieve leaderboard',
        message: 'Please try again later'
      },
      { status: 500 }
    )
  }
}

function getPopularArtists(data: LeaderboardEntry[]): Array<{name: string; count: number}> {
  const artistCounts: Record<string, number> = {}

  data.forEach(entry => {
    artistCounts[entry.artistName] = (artistCounts[entry.artistName] || 0) + 1
  })

  return Object.entries(artistCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
}
