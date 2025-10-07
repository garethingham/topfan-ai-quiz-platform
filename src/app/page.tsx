"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Crown, Trophy, Play, Sword, Star, Zap, Music, Target, Award } from "lucide-react"
import { MobileNav } from "@/components/ui/mobile-nav"
import { PWAInstallPrompt, PWAInstallButton } from "@/components/ui/pwa-install-prompt"

interface ArtistSearchResult {
  id: string
  name: string
  image: string | null
  genres: string[]
  popularity: number
}

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<ArtistSearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [recentArtists] = useState<string[]>([
    "Taylor Swift", "The Weeknd", "Drake", "Billie Eilish", "Bad Bunny"
  ])
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [username, setUsername] = useState("")

  useEffect(() => {
    if (searchQuery.length > 2) {
      searchArtists()
    } else {
      setSearchResults([])
    }
  }, [searchQuery])

  // Check for existing session on page load and cleanup expired sessions
  useEffect(() => {
    const sessionId = localStorage.getItem('sessionId')
    const userId = localStorage.getItem('userId')
    const storedUsername = localStorage.getItem('username')
    const sessionExpiry = localStorage.getItem('sessionExpiry')

    // Always check for expired sessions first (automatic cleanup)
    if (sessionExpiry && Date.now() > Number.parseInt(sessionExpiry)) {
      console.log('Session expired, cleaning up automatically...')
      // Clear all session data
      localStorage.removeItem('sessionId')
      localStorage.removeItem('userId')
      localStorage.removeItem('username')
      localStorage.removeItem('userEmail')
      localStorage.removeItem('userWallet')
      localStorage.removeItem('userStats')
      localStorage.removeItem('sessionExpiry')
      localStorage.removeItem('rememberMe')
      localStorage.removeItem('emailVerified')

      // Reset state
      setIsLoggedIn(false)
      setUsername("")
      console.log('Expired session cleaned up successfully')
      return
    }

    // If session is valid and complete, restore user state
    if (sessionId && userId && storedUsername && sessionExpiry) {
      setIsLoggedIn(true)
      setUsername(storedUsername)
      console.log('Valid session restored:', {
        userId,
        username: storedUsername,
        expiresAt: new Date(Number.parseInt(sessionExpiry)).toLocaleString()
      })
    }
  }, [])

  const searchArtists = async () => {
    setIsSearching(true)
    try {
      const response = await fetch(`/api/artists/search?q=${encodeURIComponent(searchQuery)}`)
      if (response.ok) {
        const data = await response.json()
        setSearchResults(data.artists || [])

        // Log the data source for debugging
        console.log(`Artist search source: ${data.source}`)
        if (data.message) {
          console.log(`Search message: ${data.message}`)
        }
      } else {
        console.error('Artist search failed:', response.status)
        setSearchResults([])
      }
    } catch (error) {
      console.error('Search failed:', error)
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }

  const handleArtistSelect = (artist: ArtistSearchResult) => {
    // Store artist data in localStorage for difficulty select page
    localStorage.setItem('selectedArtist', JSON.stringify({
      id: artist.id,
      name: artist.name,
      image: artist.image,
      genres: artist.genres,
      popularity: artist.popularity,
      followers: 0,
      verified: false
    }))
    window.location.href = `/quiz/difficulty-select?artistId=${artist.id}&artistName=${encodeURIComponent(artist.name)}`
  }

  const handleQuickQuiz = async (artistName: string) => {
    // First search for the artist to get their data
    try {
      const response = await fetch(`/api/artists/search?q=${encodeURIComponent(artistName)}`)
      if (response.ok) {
        const data = await response.json()
        const artist = data.artists?.find((a: ArtistSearchResult) =>
          a.name.toLowerCase() === artistName.toLowerCase()
        )

        if (artist) {
          // Store artist data in localStorage for difficulty select page
          localStorage.setItem('selectedArtist', JSON.stringify({
            id: artist.id,
            name: artist.name,
            image: artist.image,
            genres: artist.genres,
            popularity: artist.popularity,
            followers: artist.followers || 0,
            verified: artist.verified || false
          }))
          window.location.href = `/quiz/difficulty-select?artistId=${artist.id}&artistName=${encodeURIComponent(artist.name)}`
        } else {
          // Fallback: redirect to search page with basic data
          localStorage.setItem('selectedArtist', JSON.stringify({
            id: artistName.toLowerCase().replace(/\s+/g, '-'),
            name: artistName,
            image: null,
            genres: [],
            popularity: 75,
            followers: 1000000,
            verified: false
          }))
          window.location.href = `/quiz/difficulty-select?artistName=${encodeURIComponent(artistName)}`
        }
      }
    } catch (error) {
      console.error('Quick quiz search failed:', error)
      // Fallback: redirect to search page with basic data
      localStorage.setItem('selectedArtist', JSON.stringify({
        id: artistName.toLowerCase().replace(/\s+/g, '-'),
        name: artistName,
        image: null,
        genres: [],
        popularity: 75,
        followers: 1000000,
        verified: false
      }))
      window.location.href = `/quiz/difficulty-select?artistName=${encodeURIComponent(artistName)}`
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('sessionId')
    localStorage.removeItem('userId')
    localStorage.removeItem('username')
    localStorage.removeItem('userEmail')
    localStorage.removeItem('userWallet')
    localStorage.removeItem('userStats')
    localStorage.removeItem('sessionExpiry')
    localStorage.removeItem('rememberMe')
    setIsLoggedIn(false)
    setUsername("")
    console.log('User logged out')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="px-4 md:px-6 py-3 md:py-4 border-b border-gray-700">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center min-w-0 flex-1 mr-4">
            <Crown className="h-5 w-5 md:h-8 md:w-8 text-yellow-400 mr-2 md:mr-3 flex-shrink-0" />
            <div className="min-w-0">
              <h1 className="text-base md:text-2xl font-bold text-white truncate">Top Fan AI</h1>
              <p className="text-xs md:text-sm text-gray-400 hidden sm:block">AI-Powered Music Quiz Platform</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-3">
            <Link href="/raffles">
              <Button variant="ghost" size="sm" className="text-white hover:text-green-400 hover:bg-gray-800/50">
                <Award className="h-3 w-3 mr-1" />
                Raffles
              </Button>
            </Link>
            <Link href="/leaderboard">
              <Button variant="ghost" size="sm" className="text-white hover:text-yellow-400 hover:bg-gray-800/50">
                <Trophy className="h-3 w-3 mr-1" />
                Leaderboard
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="text-white hover:text-purple-400 hover:bg-gray-800/50">
                <Target className="h-3 w-3 mr-1" />
                Dashboard
              </Button>
            </Link>
            {isLoggedIn ? (
              <>
                <span className="text-white text-sm">Welcome, {username}!</span>
                <Button
                  onClick={handleLogout}
                  size="sm"
                  variant="outline"
                  className="border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black px-3"
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <PWAInstallButton />
                <Link href="/login">
                  <Button size="sm" className="bg-yellow-400 text-black hover:bg-yellow-500 px-3">
                    Sign In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" variant="outline" className="border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black px-3">
                    Get Started
                  </Button>
                </Link>
              </>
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
          {/* Main Artist Search Hero */}
          <div className="text-center mb-12 md:mb-16">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-4 md:mb-6 leading-tight">
              Are You A Top Fan?
            </h1>
            <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-white mb-4 leading-tight">
              AI-generated quizzes.
            </h2>
            <p className="text-lg md:text-xl lg:text-2xl text-gray-300 mb-6 max-w-3xl mx-auto px-2 md:px-4 leading-relaxed">
              Prove you're a true fan and compete with music lovers worldwide!
            </p>

            {/* Artist Search Section */}
            <div className="max-w-2xl mx-auto mb-6 md:mb-8 px-2 md:px-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search your favorite artist and take quiz"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-6 md:px-6 py-6 md:py-5 text-lg md:text-lg bg-gray-800 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 touch-manipulation"
                />
                {isSearching && (
                  <div className="absolute right-4 md:right-6 top-1/2 transform -translate-y-1/2">
                    <div className="animate-spin rounded-full h-5 w-5 md:h-6 md:w-6 border-b-2 border-yellow-400" />
                  </div>
                )}
              </div>

              {/* Search Results */}
              {searchResults.length > 0 && (
                <div className="mt-4 bg-gray-800 border border-gray-600 rounded-xl max-h-64 overflow-y-auto">
                  {searchResults.slice(0, 5).map((artist) => (
                    <button
                      key={artist.id}
                      onClick={() => handleArtistSelect(artist)}
                      className="w-full p-5 md:p-5 text-left hover:bg-gray-700 active:bg-gray-600 transition-colors border-b border-gray-600 last:border-b-0 flex items-center space-x-4 md:space-x-4 touch-manipulation min-h-[76px] md:min-h-[68px]"
                    >
                      {artist.image ? (
                        <img src={artist.image} alt={artist.name} className="w-14 h-14 md:w-14 md:h-14 rounded-full object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-14 h-14 md:w-14 md:h-14 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <Music className="h-7 w-7 md:h-7 md:w-7 text-black" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-semibold text-base md:text-base truncate">{artist.name}</h3>
                        <p className="text-gray-400 text-sm md:text-sm truncate">{artist.genres.slice(0, 2).join(', ')}</p>
                      </div>
                      <Button
                        size="sm"
                        className="bg-yellow-400 text-black hover:bg-yellow-500 font-semibold text-sm md:text-sm px-4 md:px-4 py-3 touch-manipulation"
                      >
                        <Play className="h-4 w-4 md:h-4 md:w-4 mr-1" />
                        Quiz
                      </Button>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <h3 className="text-2xl md:text-3xl lg:text-4xl font-bold text-yellow-400 mb-6 leading-tight">
              WIN PRIZES & EARN REWARDS EVERYDAY!
            </h3>

            {/* Call to Action Buttons */}
            <div className="flex flex-col gap-4 justify-center items-center px-2 md:px-4 max-w-md mx-auto">
              <Button
                onClick={() => (document.querySelector('input[placeholder*="Search"]') as HTMLInputElement)?.focus()}
                size="lg"
                variant="outline"
                className="w-full border-2 border-yellow-400 bg-yellow-400 text-black hover:bg-transparent hover:text-yellow-400 font-semibold px-8 py-4 text-lg transition-all duration-200 touch-manipulation min-h-[56px]"
              >
                <Play className="h-5 w-5 mr-2" />
                Find Quizzes
              </Button>
              <Link href="/raffles" className="w-full">
                <Button
                  size="lg"
                  className="w-full bg-purple-600 text-white hover:bg-white hover:text-purple-600 border-2 border-purple-600 hover:border-white font-semibold px-8 py-4 text-lg touch-manipulation min-h-[56px]"
                >
                  <Sword className="h-5 w-5 mr-2" />
                  Enter Raffles
                </Button>
              </Link>
            </div>
          </div>

          {/* How It Works Steps - Horizontal Compact Design */}
          <div className="mb-12 md:mb-16 px-2 md:px-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6 max-w-6xl mx-auto">
              {/* Step 1 */}
              <Card className="relative overflow-hidden border-yellow-500/40 hover:border-yellow-400 transition-all hover:scale-105">
                <div
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                  style={{
                    backgroundImage: `url('https://images.quiz-maker.com/images/7987e087-70b1-40a8-4af9-49d1c20a6600/public')`,
                    filter: 'brightness(0.3)',
                  }}
                />
                <div className="absolute inset-0 bg-yellow-600/20" />
                <CardContent className="relative pt-6 pb-6 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-500 text-black rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Music className="h-8 w-8" />
                  </div>
                  <div className="text-yellow-400 font-bold text-lg mb-2">1. Prove Fandom</div>
                  <h3 className="text-white font-semibold mb-3 text-sm leading-tight">Take AI-generated quizzes</h3>
                  <p className="text-black text-xs leading-relaxed font-medium bg-white/80 rounded px-2 py-1">Test your knowledge of favorite artists</p>
                </CardContent>
              </Card>

              {/* Step 2 */}
              <Card className="relative overflow-hidden border-purple-500/40 hover:border-purple-400 transition-all hover:scale-105">
                <div
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                  style={{
                    backgroundImage: `url('https://static.vecteezy.com/system/resources/previews/008/680/356/non_2x/pain-point-icon-pain-red-circle-mark-target-spot-symbol-for-medical-design-concept-killer-for-headaches-abdominal-aches-editable-stroke-illustration-isolated-on-white-background-vector.jpg')`,
                    filter: 'brightness(0.3)',
                  }}
                />
                <div className="absolute inset-0 bg-purple-600/20" />
                <CardContent className="relative pt-6 pb-6 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Star className="h-8 w-8" />
                  </div>
                  <div className="text-purple-400 font-bold text-lg mb-2">2. Earn Points</div>
                  <h3 className="text-white font-semibold mb-3 text-sm leading-tight">Score high on quizzes</h3>
                  <p className="text-black text-xs leading-relaxed font-medium bg-white/80 rounded px-2 py-1">Accumulate points for every completion</p>
                </CardContent>
              </Card>

              {/* Step 3 */}
              <Card className="relative overflow-hidden border-green-500/40 hover:border-green-400 transition-all hover:scale-105">
                <div
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                  style={{
                    backgroundImage: `url('https://www.citypng.com/public/uploads/preview/orange-outline-ticket-pass-icon-transparent-png-701751694966478dsykqayo6d.png')`,
                    filter: 'brightness(0.4)',
                  }}
                />
                <div className="absolute inset-0 bg-green-600/20" />
                <CardContent className="relative pt-6 pb-6 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Trophy className="h-8 w-8" />
                  </div>
                  <div className="text-green-400 font-bold text-lg mb-2">3. Buy Tickets</div>
                  <h3 className="text-white font-semibold mb-3 text-sm leading-tight">Convert points to raffle tickets</h3>
                  <p className="text-black text-xs leading-relaxed font-medium bg-white/80 rounded px-2 py-1">Enter amazing prize raffles</p>
                </CardContent>
              </Card>

              {/* Step 4 */}
              <Card className="relative overflow-hidden border-orange-500/40 hover:border-orange-400 transition-all hover:scale-105">
                <div
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                  style={{
                    backgroundImage: `url('https://static.vecteezy.com/system/resources/previews/035/788/091/non_2x/winner-cup-icon-champion-trophy-symbol-sport-award-sign-winner-prize-champions-celebration-winning-concept-isolated-on-white-background-reward-victory-illustration-vector.jpg')`,
                    filter: 'brightness(0.4)',
                  }}
                />
                <div className="absolute inset-0 bg-orange-600/20" />
                <CardContent className="relative pt-6 pb-6 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Award className="h-8 w-8" />
                  </div>
                  <div className="text-orange-400 font-bold text-lg mb-2">4. Win Prizes</div>
                  <h3 className="text-white font-semibold mb-3 text-sm leading-tight">Daily raffle opportunities</h3>
                  <p className="text-black text-xs leading-relaxed font-medium bg-white/80 rounded px-2 py-1">Concert tickets, trips & experiences</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Featured Quizzes & Raffles */}
          <div className="text-center px-2 md:px-4">
            <h3 className="text-3xl md:text-3xl lg:text-4xl font-bold text-white mb-8">Featured Quizzes & Raffles</h3>

            {/* Top Artist & Festival Quizzes */}
            <div className="mb-12">
              <h4 className="text-2xl md:text-2xl font-bold text-yellow-400 mb-6">Top Artist & Festival Quizzes</h4>
              <div className="flex flex-col gap-6 md:gap-8 mb-8 max-w-2xl mx-auto">
                <Link href="/artist/carl-cox">
                  <Card className="bg-gradient-to-r from-red-600 to-pink-600 border-none hover:scale-105 transition-transform cursor-pointer">
                    <CardContent className="pt-8 pb-8 text-center">
                      <div className="text-4xl mb-4">🎧</div>
                      <h5 className="text-white font-bold text-xl mb-3">Carl Cox Quiz</h5>
                      <p className="text-white/90 text-base mb-6">Test your knowledge of the legendary techno master</p>
                      <Button size="lg" className="bg-white text-red-600 hover:bg-gray-100 text-base px-6 py-3">
                        Take Quiz
                      </Button>
                    </CardContent>
                  </Card>
                </Link>

                <Link href="/artist/skepta">
                  <Card className="bg-gradient-to-r from-gray-700 to-black border-none hover:scale-105 transition-transform cursor-pointer">
                    <CardContent className="pt-8 pb-8 text-center">
                      <div className="text-4xl mb-4">🎤</div>
                      <h5 className="text-white font-bold text-xl mb-3">Skepta Quiz</h5>
                      <p className="text-white/90 text-base mb-6">How well do you know the grime legend?</p>
                      <Button size="lg" className="bg-white text-gray-700 hover:bg-gray-100 text-base px-6 py-3">
                        Take Quiz
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              </div>
            </div>

            {/* Top Raffles & Prizes */}
            <div>
              <h4 className="text-2xl md:text-2xl font-bold text-yellow-400 mb-6">Top Raffles & Prizes</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-6">
                <Link href="/raffles">
                  <Card className="bg-gradient-to-br from-orange-500 to-red-500 border-none hover:scale-105 transition-transform cursor-pointer">
                    <CardContent className="pt-8 pb-8 text-center">
                      <div className="text-4xl mb-4">🏝️</div>
                      <h5 className="text-white font-bold text-xl mb-3">Ibiza Raffle</h5>
                      <p className="text-white/90 text-base mb-6">3-day VIP trip to Ibiza's hottest clubs</p>
                      <Badge className="bg-white text-orange-600 text-sm px-3 py-1">1 ticket</Badge>
                    </CardContent>
                  </Card>
                </Link>

                <Link href="/raffles">
                  <Card className="bg-gradient-to-br from-purple-500 to-pink-500 border-none hover:scale-105 transition-transform cursor-pointer">
                    <CardContent className="pt-8 pb-8 text-center">
                      <div className="text-4xl mb-4">🎰</div>
                      <h5 className="text-white font-bold text-xl mb-3">Vegas Raffle</h5>
                      <p className="text-white/90 text-base mb-6">EDC Vegas weekend with VIP passes</p>
                      <Badge className="bg-white text-purple-600 text-sm px-3 py-1">1 ticket</Badge>
                    </CardContent>
                  </Card>
                </Link>

                <Link href="/raffles">
                  <Card className="bg-gradient-to-br from-green-500 to-blue-500 border-none hover:scale-105 transition-transform cursor-pointer">
                    <CardContent className="pt-8 pb-8 text-center">
                      <div className="text-4xl mb-4">🌵</div>
                      <h5 className="text-white font-bold text-xl mb-3">Coachella Raffle</h5>
                      <p className="text-white/90 text-base mb-6">VIP passes + backstage experience</p>
                      <Badge className="bg-white text-green-600 text-sm px-3 py-1">1 ticket</Badge>
                    </CardContent>
                  </Card>
                </Link>

                <Link href="/raffles">
                  <Card className="bg-gradient-to-br from-red-500 to-orange-500 border-none hover:scale-105 transition-transform cursor-pointer">
                    <CardContent className="pt-8 pb-8 text-center">
                      <div className="text-4xl mb-4">🇬🇧</div>
                      <h5 className="text-white font-bold text-xl mb-3">London Live Raffle</h5>
                      <p className="text-white/90 text-base mb-6">Front row tickets to O2 Arena shows</p>
                      <Badge className="bg-white text-red-600 text-sm px-3 py-1">1 ticket</Badge>
                    </CardContent>
                  </Card>
                </Link>

                <Link href="/raffles">
                  <Card className="bg-gradient-to-br from-indigo-500 to-purple-500 border-none hover:scale-105 transition-transform cursor-pointer">
                    <CardContent className="pt-8 pb-8 text-center">
                      <div className="text-4xl mb-4">🎪</div>
                      <h5 className="text-white font-bold text-xl mb-3">Soultown Festival Raffle</h5>
                      <p className="text-white/90 text-base mb-6">VIP weekend passes + artist meet & greets</p>
                      <Badge className="bg-white text-indigo-600 text-sm px-3 py-1">1 ticket</Badge>
                    </CardContent>
                  </Card>
                </Link>

                <Link href="/raffles">
                  <Card className="bg-gradient-to-br from-yellow-500 to-orange-500 border-none hover:scale-105 transition-transform cursor-pointer">
                    <CardContent className="pt-8 pb-8 text-center">
                      <div className="text-4xl mb-4">🎵</div>
                      <h5 className="text-white font-bold text-xl mb-3">Daily Live Music Raffle</h5>
                      <p className="text-white/90 text-base mb-6">Local concert tickets updated daily</p>
                      <Badge className="bg-white text-yellow-600 text-sm px-3 py-1">1 ticket</Badge>
                    </CardContent>
                  </Card>
                </Link>
              </div>

              <div className="mt-8">
                <p className="text-gray-300 text-xl mb-6">
                  <strong>Take quizzes, prove fandom and win prizes. Buy multiple tickets for better chances!</strong>
                </p>
                <Link href="/raffles">
                  <Button size="lg" className="bg-yellow-400 text-black hover:bg-yellow-500 font-semibold px-8 py-4 text-lg">
                    <Trophy className="h-5 w-5 mr-2" />
                    Start Winning Now
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PWA Install Prompt */}
      <PWAInstallPrompt />
    </div>
  )
}
