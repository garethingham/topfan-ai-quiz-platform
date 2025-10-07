"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Crown, Trophy, Play, Star, Music, Clock, Award, Users, Heart, ExternalLink, Share2 } from "lucide-react"
import { MobileNav } from "@/components/ui/mobile-nav"

interface Artist {
  id: string
  name: string
  slug: string
  genre: string[]
  bio: string
  yearActive: string
  image: string
  verified: boolean
  stats: {
    followers: string
    monthlyListeners: string
    topTrack: string
  }
  quizzes: Quiz[]
  achievements: Achievement[]
  socialLinks: {
    spotify?: string
    instagram?: string
    twitter?: string
    website?: string
  }
}

interface Quiz {
  id: string
  title: string
  difficulty: "Easy" | "Medium" | "Hard" | "Expert"
  questions: number
  timeLimit: number
  description: string
  completions: number
  averageScore: number
  featured: boolean
}

interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  rarity: "Common" | "Rare" | "Epic" | "Legendary"
  unlockCondition: string
}

const artistsData: { [key: string]: Artist } = {
  "carl-cox": {
    id: "carl-cox",
    name: "Carl Cox",
    slug: "carl-cox",
    genre: ["Techno", "House", "Electronic"],
    bio: "Carl Cox is a British house and techno club DJ, radio DJ and record producer. He's been a mainstay of the global electronic music scene for over three decades, earning the title 'King of Techno'. Known for his legendary sets at Space Ibiza and his infectious energy behind the decks.",
    yearActive: "1980 - Present",
    image: "🎧",
    verified: true,
    stats: {
      followers: "2.1M",
      monthlyListeners: "890K",
      topTrack: "I Want You (Forever)"
    },
    quizzes: [
      {
        id: "carl-cox-legend",
        title: "Carl Cox: Techno Legend",
        difficulty: "Medium",
        questions: 15,
        timeLimit: 600,
        description: "Test your knowledge of Carl Cox's legendary career spanning four decades",
        completions: 1247,
        averageScore: 73,
        featured: true
      },
      {
        id: "carl-cox-ibiza",
        title: "Carl Cox at Space Ibiza",
        difficulty: "Hard",
        questions: 20,
        timeLimit: 900,
        description: "Deep dive into Carl's legendary residency at Space Ibiza",
        completions: 543,
        averageScore: 65,
        featured: false
      },
      {
        id: "carl-cox-discography",
        title: "Carl Cox Discography Deep Dive",
        difficulty: "Expert",
        questions: 25,
        timeLimit: 1200,
        description: "For true fans: tracks, remixes, and collaborations",
        completions: 189,
        averageScore: 58,
        featured: false
      }
    ],
    achievements: [
      {
        id: "techno-master",
        name: "Techno Master",
        description: "Complete all Carl Cox quizzes with 80%+ score",
        icon: "🏆",
        rarity: "Legendary",
        unlockCondition: "Score 80%+ on all 3 Carl Cox quizzes"
      },
      {
        id: "space-veteran",
        name: "Space Veteran",
        description: "Ace the Space Ibiza quiz",
        icon: "🏝️",
        rarity: "Epic",
        unlockCondition: "Score 90%+ on Space Ibiza quiz"
      },
      {
        id: "carl-fan",
        name: "Carl Cox Fan",
        description: "Complete your first Carl Cox quiz",
        icon: "🎵",
        rarity: "Common",
        unlockCondition: "Complete any Carl Cox quiz"
      }
    ],
    socialLinks: {
      spotify: "https://open.spotify.com/artist/6FQqZYVfTNQ1pCqfkwVFEa",
      instagram: "https://instagram.com/carlcoxofficial",
      twitter: "https://twitter.com/carlcox",
      website: "https://carlcox.com"
    }
  },
  "soultown-festival": {
    id: "soultown-festival",
    name: "Soultown Festival",
    slug: "soultown-festival",
    genre: ["Soul", "R&B", "Jazz", "Gospel"],
    bio: "Soultown Festival is the UK's premier celebration of soul, R&B, and gospel music. Founded in 2018, it has quickly become a must-attend event featuring legendary artists, emerging talent, and unforgettable performances in intimate venues across historic towns.",
    yearActive: "2018 - Present",
    image: "🎪",
    verified: true,
    stats: {
      followers: "156K",
      monthlyListeners: "45K",
      topTrack: "Festival Anthem 2024"
    },
    quizzes: [
      {
        id: "soultown-history",
        title: "Soultown Festival Origins",
        difficulty: "Easy",
        questions: 12,
        timeLimit: 480,
        description: "Learn about the festival's founding and early years",
        completions: 892,
        averageScore: 81,
        featured: true
      },
      {
        id: "soultown-artists",
        title: "Soultown Lineup Knowledge",
        difficulty: "Medium",
        questions: 18,
        timeLimit: 720,
        description: "Test your knowledge of past and present festival performers",
        completions: 634,
        averageScore: 69,
        featured: true
      },
      {
        id: "soultown-venues",
        title: "Soultown Venues & Locations",
        difficulty: "Hard",
        questions: 15,
        timeLimit: 600,
        description: "Deep dive into the unique venues and towns that host Soultown",
        completions: 267,
        averageScore: 62,
        featured: false
      }
    ],
    achievements: [
      {
        id: "festival-expert",
        name: "Festival Expert",
        description: "Master all aspects of Soultown Festival",
        icon: "🎪",
        rarity: "Legendary",
        unlockCondition: "Complete all Soultown quizzes with 85%+"
      },
      {
        id: "soul-scholar",
        name: "Soul Scholar",
        description: "Demonstrate deep knowledge of soul music history",
        icon: "📚",
        rarity: "Epic",
        unlockCondition: "Score 90%+ on any Soultown quiz"
      },
      {
        id: "festival-fan",
        name: "Festival Fan",
        description: "Welcome to the Soultown community",
        icon: "🎵",
        rarity: "Common",
        unlockCondition: "Complete your first Soultown quiz"
      }
    ],
    socialLinks: {
      instagram: "https://instagram.com/soultownfestival",
      twitter: "https://twitter.com/soultownfest",
      website: "https://soultownfestival.com"
    }
  }
}

export default function ArtistPage() {
  const params = useParams()
  const artistSlug = params?.artistName as string
  const [artist, setArtist] = useState<Artist | null>(null)
  const [userStats, setUserStats] = useState({
    quizzesCompleted: 0,
    averageScore: 0,
    achievementsUnlocked: 0
  })
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    // Find artist data
    const foundArtist = Object.values(artistsData).find(a => a.slug === artistSlug)
    setArtist(foundArtist || null)

    // Check login status
    const sessionId = localStorage.getItem('sessionId')
    if (sessionId) {
      setIsLoggedIn(true)
      // Mock user stats - in real app this would come from API
      setUserStats({
        quizzesCompleted: foundArtist ? Math.floor(Math.random() * foundArtist.quizzes.length) : 0,
        averageScore: 75 + Math.floor(Math.random() * 20),
        achievementsUnlocked: Math.floor(Math.random() * 3)
      })
    }
  }, [artistSlug])

  const handleStartQuiz = (quiz: Quiz) => {
    if (!isLoggedIn) {
      window.location.href = '/login'
      return
    }

    // Store quiz data and redirect to quiz page
    localStorage.setItem('selectedQuiz', JSON.stringify({
      ...quiz,
      artistName: artist?.name,
      artistImage: artist?.image
    }))
    window.location.href = `/quiz/play?quizId=${quiz.id}&artistName=${encodeURIComponent(artist?.name || '')}`
  }

  const shareArtist = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${artist?.name} - Top Fan AI`,
          text: `Check out ${artist?.name} quizzes on Top Fan AI!`,
          url: window.location.href
        })
      } catch (error) {
        console.log('Error sharing:', error)
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href)
      alert('Link copied to clipboard!')
    }
  }

  if (!artist) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <Card className="bg-black/50 border-gray-700">
          <CardContent className="pt-8 pb-8 text-center">
            <Music className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Artist Not Found</h2>
            <p className="text-gray-400 mb-4">Sorry, we couldn't find that artist.</p>
            <Link href="/">
              <Button className="bg-yellow-400 text-black hover:bg-yellow-500">
                Back to Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy": return "text-green-400 border-green-400"
      case "Medium": return "text-yellow-400 border-yellow-400"
      case "Hard": return "text-orange-400 border-orange-400"
      case "Expert": return "text-red-400 border-red-400"
      default: return "text-gray-400 border-gray-400"
    }
  }

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "Common": return "text-gray-400 border-gray-400"
      case "Rare": return "text-blue-400 border-blue-400"
      case "Epic": return "text-purple-400 border-purple-400"
      case "Legendary": return "text-yellow-400 border-yellow-400"
      default: return "text-gray-400 border-gray-400"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="px-4 md:px-6 py-3 md:py-4 border-b border-gray-700">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center min-w-0 flex-1 mr-4">
            <Link href="/" className="flex items-center">
              <Crown className="h-5 w-5 md:h-8 md:w-8 text-yellow-400 mr-2 md:mr-3 flex-shrink-0" />
              <div className="min-w-0">
                <h1 className="text-base md:text-2xl font-bold text-white truncate">Top Fan AI</h1>
                <p className="text-xs md:text-sm text-gray-400 hidden sm:block">Artist Quizzes</p>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-3">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-white hover:text-yellow-400 hover:bg-gray-800/50">
                Home
              </Button>
            </Link>
            <Link href="/raffles">
              <Button variant="ghost" size="sm" className="text-white hover:text-yellow-400 hover:bg-gray-800/50">
                Raffles
              </Button>
            </Link>
            <Link href="/leaderboard">
              <Button variant="ghost" size="sm" className="text-white hover:text-yellow-400 hover:bg-gray-800/50">
                <Trophy className="h-3 w-3 mr-1" />
                Leaderboard
              </Button>
            </Link>
            {!isLoggedIn && (
              <Link href="/login">
                <Button size="sm" className="bg-yellow-400 text-black hover:bg-yellow-500">
                  Sign In
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Navigation */}
          <div className="lg:hidden">
            <MobileNav />
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 py-8 md:py-12">
        <div className="max-w-6xl mx-auto">
          {/* Breadcrumb */}
          <div className="flex items-center space-x-2 text-sm text-gray-400 mb-6">
            <Link href="/" className="hover:text-yellow-400">Home</Link>
            <span>/</span>
            <Link href="/artists" className="hover:text-yellow-400">Artists</Link>
            <span>/</span>
            <span className="text-white">{artist.name}</span>
          </div>

          {/* Artist Header */}
          <div className="text-center mb-8 md:mb-12">
            <div className="flex items-center justify-center mb-4">
              <div className="text-6xl md:text-8xl mr-4">{artist.image}</div>
              <div className="text-left">
                <div className="flex items-center mb-2">
                  <h1 className="text-3xl md:text-5xl font-bold text-white">{artist.name}</h1>
                  {artist.verified && (
                    <Badge className="ml-3 bg-blue-500 text-white">
                      <Star className="h-3 w-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 mb-2">
                  {artist.genre.map((genre) => (
                    <Badge key={genre} variant="outline" className="border-gray-600 text-gray-300">
                      {genre}
                    </Badge>
                  ))}
                </div>
                <p className="text-gray-400">{artist.yearActive}</p>
              </div>
            </div>

            <p className="text-base md:text-lg text-gray-300 max-w-3xl mx-auto mb-6">
              {artist.bio}
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 max-w-md mx-auto mb-6">
              <div className="text-center">
                <div className="text-xl md:text-2xl font-bold text-white">{artist.stats.followers}</div>
                <div className="text-xs md:text-sm text-gray-400">Followers</div>
              </div>
              <div className="text-center">
                <div className="text-xl md:text-2xl font-bold text-white">{artist.stats.monthlyListeners}</div>
                <div className="text-xs md:text-sm text-gray-400">Monthly Listeners</div>
              </div>
              <div className="text-center">
                <div className="text-xl md:text-2xl font-bold text-white">{artist.quizzes.length}</div>
                <div className="text-xs md:text-sm text-gray-400">Quizzes Available</div>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex justify-center space-x-3 mb-6">
              {artist.socialLinks.spotify && (
                <a href={artist.socialLinks.spotify} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" variant="outline" className="border-green-500 text-green-500 hover:bg-green-500 hover:text-white">
                    <Music className="h-4 w-4 mr-1" />
                    Spotify
                  </Button>
                </a>
              )}
              {artist.socialLinks.website && (
                <a href={artist.socialLinks.website} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" variant="outline" className="border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white">
                    <ExternalLink className="h-4 w-4 mr-1" />
                    Website
                  </Button>
                </a>
              )}
              <Button size="sm" variant="outline" onClick={shareArtist} className="border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-white">
                <Share2 className="h-4 w-4 mr-1" />
                Share
              </Button>
            </div>
          </div>

          {/* User Progress */}
          {isLoggedIn && (
            <Card className="bg-gradient-to-r from-green-600 to-blue-600 border-none mb-8">
              <CardContent className="pt-6 pb-6">
                <h3 className="text-xl font-bold text-white mb-4 text-center">Your {artist.name} Progress</h3>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-white">{userStats.quizzesCompleted}</div>
                    <div className="text-sm text-white/80">Quizzes Completed</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white">{userStats.averageScore}%</div>
                    <div className="text-sm text-white/80">Average Score</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white">{userStats.achievementsUnlocked}</div>
                    <div className="text-sm text-white/80">Achievements</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quizzes Section */}
          <div className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 text-center">
              {artist.name} Quizzes
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {artist.quizzes.map((quiz) => (
                <Card key={quiz.id} className={`bg-black/50 border-gray-700 hover:border-yellow-400/50 transition-all duration-200 ${quiz.featured ? 'ring-2 ring-yellow-400/30' : ''}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between mb-2">
                      <CardTitle className="text-white text-lg">{quiz.title}</CardTitle>
                      {quiz.featured && (
                        <Badge className="bg-yellow-400 text-black text-xs">
                          <Star className="h-3 w-3 mr-1" />
                          Featured
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="text-gray-400">
                      {quiz.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <Badge variant="outline" className={`${getDifficultyColor(quiz.difficulty)}`}>
                        {quiz.difficulty}
                      </Badge>
                      <div className="flex items-center text-gray-400">
                        <Clock className="h-4 w-4 mr-1" />
                        {Math.floor(quiz.timeLimit / 60)}min
                      </div>
                    </div>

                    <div className="space-y-2 text-sm text-gray-300">
                      <div className="flex items-center justify-between">
                        <span>Questions:</span>
                        <span className="text-white">{quiz.questions}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Completions:</span>
                        <span className="text-white">{quiz.completions.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Average Score:</span>
                        <span className="text-white">{quiz.averageScore}%</span>
                      </div>
                    </div>

                    <Button
                      onClick={() => handleStartQuiz(quiz)}
                      className="w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      {isLoggedIn ? 'Start Quiz' : 'Sign In to Play'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Achievements Section */}
          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 text-center">
              {artist.name} Achievements
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {artist.achievements.map((achievement) => (
                <Card key={achievement.id} className="bg-black/50 border-gray-700">
                  <CardContent className="pt-6 pb-6 text-center">
                    <div className="text-3xl mb-3">{achievement.icon}</div>
                    <h3 className="text-white font-bold mb-2">{achievement.name}</h3>
                    <p className="text-gray-400 text-sm mb-3">{achievement.description}</p>
                    <Badge variant="outline" className={`${getRarityColor(achievement.rarity)} text-xs`}>
                      {achievement.rarity}
                    </Badge>
                    <p className="text-xs text-gray-500 mt-2">{achievement.unlockCondition}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* CTA Section */}
          <Card className="bg-gradient-to-r from-purple-600 to-blue-600 border-none text-center">
            <CardContent className="pt-8 pb-8">
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">
                Ready to prove you're a true {artist.name} fan?
              </h3>
              <p className="text-white/90 mb-6 max-w-2xl mx-auto">
                Take all the quizzes, unlock achievements, and climb the {artist.name} leaderboard!
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={() => handleStartQuiz(artist.quizzes[0])}
                  size="lg"
                  className="bg-white text-purple-600 hover:bg-gray-100 font-semibold"
                >
                  <Play className="h-5 w-5 mr-2" />
                  Start First Quiz
                </Button>
                <Link href="/raffles">
                  <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-purple-600">
                    <Trophy className="h-5 w-5 mr-2" />
                    View Raffles
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
