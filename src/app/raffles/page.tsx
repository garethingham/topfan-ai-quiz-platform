"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Crown, Trophy, Clock, MapPin, Calendar, Users, Star, Ticket, Gift, Music } from "lucide-react"
import { MobileNav } from "@/components/ui/mobile-nav"

interface Raffle {
  id: string
  name: string
  description: string
  longDescription: string
  prize: string
  location: string
  ticketCost: number
  maxTickets: number
  soldTickets: number
  drawDate: string
  category: "concerts" | "trips" | "merchandise" | "experiences"
  featured: boolean
  image: string
  rules: string[]
  sponsors: string[]
}

const raffles: Raffle[] = [
  {
    id: "ibiza-vip",
    name: "Ibiza VIP Experience",
    description: "3-day VIP trip to Ibiza's hottest clubs",
    longDescription: "Experience the ultimate Ibiza adventure with VIP access to the world's most exclusive clubs including Pacha, Amnesia, and Ushuaïa. Package includes luxury accommodation, private transfers, and backstage access.",
    prize: "£3,500 Value",
    location: "Ibiza, Spain",
    ticketCost: 5,
    maxTickets: 1000,
    soldTickets: 723,
    drawDate: "2025-01-15",
    category: "trips",
    featured: true,
    image: "🏝️",
    rules: [
      "Must be 18+ to enter",
      "Trip dates: March 15-18, 2025",
      "Flights from UK included",
      "Non-transferable prize"
    ],
    sponsors: ["Pacha Ibiza", "Ushuaïa Beach Hotel"]
  },
  {
    id: "vegas-edc",
    name: "Vegas EDC Weekend",
    description: "EDC Vegas weekend with VIP passes",
    longDescription: "The ultimate EDC Las Vegas experience featuring 3-day VIP passes, luxury suite accommodation at MGM Grand, and exclusive artist meet & greets. Plus $1,000 spending money for the weekend.",
    prize: "£4,200 Value",
    location: "Las Vegas, USA",
    ticketCost: 8,
    maxTickets: 800,
    soldTickets: 445,
    drawDate: "2025-01-20",
    category: "experiences",
    featured: true,
    image: "🎰",
    rules: [
      "Must be 21+ for Las Vegas",
      "Festival dates: May 16-18, 2025",
      "Return flights included",
      "Accommodation for 4 nights"
    ],
    sponsors: ["EDC Las Vegas", "MGM Grand"]
  },
  {
    id: "coachella-backstage",
    name: "Coachella VIP + Backstage",
    description: "VIP passes + backstage experience",
    longDescription: "Complete Coachella experience with VIP passes for both weekends, exclusive backstage access, artist meet & greets, and luxury glamping accommodation in the Mojave Desert.",
    prize: "£5,000 Value",
    location: "California, USA",
    ticketCost: 10,
    maxTickets: 500,
    soldTickets: 312,
    drawDate: "2025-01-25",
    category: "experiences",
    featured: true,
    image: "🌵",
    rules: [
      "Choose Weekend 1 or 2",
      "Festival dates: April 11-20, 2025",
      "Glamping accommodation included",
      "Photography permitted in VIP areas"
    ],
    sponsors: ["Coachella Music Festival", "Desert Glamping Co"]
  },
  {
    id: "london-o2",
    name: "London Live Concert Series",
    description: "Front row tickets to O2 Arena shows",
    longDescription: "Experience the best live music London has to offer with front row tickets to 5 different shows at the O2 Arena, plus backstage passes and meet & greets with performing artists.",
    prize: "£2,000 Value",
    location: "London, UK",
    ticketCost: 6,
    maxTickets: 750,
    soldTickets: 521,
    drawDate: "2025-01-18",
    category: "concerts",
    featured: true,
    image: "🇬🇧",
    rules: [
      "Valid for 12 months from draw date",
      "Subject to artist availability",
      "Includes transport to venue",
      "Meet & greet photos included"
    ],
    sponsors: ["O2 Arena", "AEG Presents"]
  },
  {
    id: "daily-music",
    name: "Daily Live Music Raffle",
    description: "Local concert tickets updated daily",
    longDescription: "Win tickets to today's hottest local concerts and gigs. New prizes added every day featuring emerging artists, tribute bands, and surprise special guests at venues across the UK.",
    prize: "£50-200 Value",
    location: "UK Wide",
    ticketCost: 3,
    maxTickets: 200,
    soldTickets: 156,
    drawDate: "Daily at 6 PM",
    category: "concerts",
    featured: false,
    image: "🎵",
    rules: [
      "New draw every day",
      "Tickets valid for events within 7 days",
      "UK venues only",
      "Age restrictions vary by venue"
    ],
    sponsors: ["Ticketmaster", "Local Venues Network"]
  },
  {
    id: "carl-cox-masterclass",
    name: "Carl Cox DJ Masterclass",
    description: "Private DJ lesson with techno legend",
    longDescription: "One-on-one DJ masterclass with Carl Cox in his private studio. Learn mixing techniques, music selection, and the secrets behind his legendary sets. Includes signed vinyl collection and professional photos.",
    prize: "£1,500 Value",
    location: "London Studio",
    ticketCost: 12,
    maxTickets: 100,
    soldTickets: 67,
    drawDate: "2025-01-30",
    category: "experiences",
    featured: true,
    image: "🎧",
    rules: [
      "2-hour private session",
      "Professional photography included",
      "Signed vinyl collection gift",
      "Must bring own headphones"
    ],
    sponsors: ["Carl Cox Music", "Studio Works"]
  }
]

export default function RafflesPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [userPoints, setUserPoints] = useState(0)
  const [userTickets, setUserTickets] = useState<{[key: string]: number}>({})
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    // Check login status and load user data
    const sessionId = localStorage.getItem('sessionId')
    if (sessionId) {
      setIsLoggedIn(true)
      // Mock user points - in real app this would come from API
      setUserPoints(150)
      setUserTickets({
        "ibiza-vip": 2,
        "london-o2": 1,
        "daily-music": 5
      })
    }
  }, [])

  const categories = [
    { id: "all", name: "All Raffles", icon: Gift },
    { id: "trips", name: "Trips", icon: MapPin },
    { id: "concerts", name: "Concerts", icon: Music },
    { id: "experiences", name: "Experiences", icon: Star },
    { id: "merchandise", name: "Merchandise", icon: Ticket }
  ]

  const filteredRaffles = selectedCategory === "all"
    ? raffles
    : raffles.filter(raffle => raffle.category === selectedCategory)

  const handleEnterRaffle = (raffleId: string, ticketCost: number) => {
    if (!isLoggedIn) {
      // Redirect to login
      window.location.href = '/login'
      return
    }

    if (userPoints < ticketCost) {
      alert(`You need ${ticketCost} points to enter this raffle. You have ${userPoints} points.`)
      return
    }

    // In real app, this would call an API
    setUserPoints(prev => prev - ticketCost)
    setUserTickets(prev => ({
      ...prev,
      [raffleId]: (prev[raffleId] || 0) + 1
    }))

    alert(`Successfully entered raffle! You now have ${userTickets[raffleId] + 1} tickets for this raffle.`)
  }

  const formatTimeUntilDraw = (drawDate: string) => {
    if (drawDate === "Daily at 6 PM") return drawDate

    const now = new Date()
    const draw = new Date(drawDate)
    const diff = draw.getTime() - now.getTime()
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24))

    if (days < 0) return "Draw completed"
    if (days === 0) return "Drawing today!"
    if (days === 1) return "Drawing tomorrow"
    return `${days} days until draw`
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
                <p className="text-xs md:text-sm text-gray-400 hidden sm:block">Raffles & Prizes</p>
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
            <Link href="/leaderboard">
              <Button variant="ghost" size="sm" className="text-white hover:text-yellow-400 hover:bg-gray-800/50">
                <Trophy className="h-3 w-3 mr-1" />
                Leaderboard
              </Button>
            </Link>
            {isLoggedIn && (
              <div className="text-white text-sm bg-gray-800 px-3 py-1 rounded-full">
                {userPoints} points
              </div>
            )}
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
          {/* Page Header */}
          <div className="text-center mb-8 md:mb-12">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
              🎟️ Live Raffles & Prizes
            </h2>
            <p className="text-base md:text-lg text-gray-300 mb-6 max-w-3xl mx-auto">
              Enter raffles with your quiz points and win amazing music experiences, concert tickets, and exclusive prizes!
            </p>

            {isLoggedIn ? (
              <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white p-4 rounded-xl mb-6 max-w-md mx-auto">
                <div className="flex items-center justify-center space-x-2">
                  <Crown className="h-5 w-5" />
                  <span className="font-bold">You have {userPoints} points to spend</span>
                </div>
              </div>
            ) : (
              <Card className="bg-yellow-400/10 border-yellow-400 max-w-md mx-auto mb-6">
                <CardContent className="pt-4">
                  <p className="text-yellow-400 text-sm">
                    <Link href="/login" className="font-bold underline">Sign in</Link> to enter raffles with your quiz points!
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 justify-center mb-8">
            {categories.map((category) => (
              <Button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                variant={selectedCategory === category.id ? "default" : "outline"}
                size="sm"
                className={`${
                  selectedCategory === category.id
                    ? "bg-yellow-400 text-black"
                    : "border-gray-600 text-gray-300 hover:text-yellow-400 hover:border-yellow-400"
                }`}
              >
                <category.icon className="h-4 w-4 mr-2" />
                {category.name}
              </Button>
            ))}
          </div>

          {/* Raffles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {filteredRaffles.map((raffle) => (
              <Card key={raffle.id} className={`bg-black/50 border-gray-700 hover:border-yellow-400/50 transition-all duration-200 ${raffle.featured ? 'ring-2 ring-yellow-400/30' : ''}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="text-4xl mb-2">{raffle.image}</div>
                    {raffle.featured && (
                      <Badge className="bg-yellow-400 text-black text-xs">
                        <Star className="h-3 w-3 mr-1" />
                        Featured
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-white text-lg">{raffle.name}</CardTitle>
                  <CardDescription className="text-gray-400">
                    {raffle.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-gray-300">
                      <Gift className="h-4 w-4 mr-2 text-green-400" />
                      <span className="font-semibold text-green-400">{raffle.prize}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-300">
                      <MapPin className="h-4 w-4 mr-2 text-blue-400" />
                      {raffle.location}
                    </div>
                    <div className="flex items-center text-sm text-gray-300">
                      <Clock className="h-4 w-4 mr-2 text-orange-400" />
                      {formatTimeUntilDraw(raffle.drawDate)}
                    </div>
                    <div className="flex items-center text-sm text-gray-300">
                      <Users className="h-4 w-4 mr-2 text-purple-400" />
                      {raffle.soldTickets}/{raffle.maxTickets} tickets sold
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(raffle.soldTickets / raffle.maxTickets) * 100}%` }}
                    />
                  </div>

                  {/* User's Tickets */}
                  {userTickets[raffle.id] && (
                    <div className="bg-green-600/20 border border-green-600 rounded-lg p-2">
                      <div className="flex items-center text-green-400 text-sm">
                        <Ticket className="h-4 w-4 mr-2" />
                        You have {userTickets[raffle.id]} ticket{userTickets[raffle.id] !== 1 ? 's' : ''}
                      </div>
                    </div>
                  )}

                  {/* Entry Button */}
                  <Button
                    onClick={() => handleEnterRaffle(raffle.id, raffle.ticketCost)}
                    className="w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold"
                    disabled={!isLoggedIn || raffle.soldTickets >= raffle.maxTickets}
                  >
                    <Ticket className="h-4 w-4 mr-2" />
                    {!isLoggedIn ? 'Sign In to Enter' :
                     raffle.soldTickets >= raffle.maxTickets ? 'Sold Out' :
                     `Enter for ${raffle.ticketCost} points`}
                  </Button>

                  {/* View Details Button */}
                  <Link href={`/raffles/${raffle.id}`}>
                    <Button variant="outline" size="sm" className="w-full border-gray-600 text-gray-300 hover:text-yellow-400 hover:border-yellow-400">
                      View Details & Rules
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* How It Works Section */}
          <Card className="bg-gradient-to-r from-purple-600 to-blue-600 border-none mb-8">
            <CardContent className="pt-8 pb-8 text-center">
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-6">How Raffles Work</h3>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-white font-bold text-lg">1</span>
                  </div>
                  <p className="text-white text-sm">Take quizzes to earn points</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-white font-bold text-lg">2</span>
                  </div>
                  <p className="text-white text-sm">Spend points to buy raffle tickets</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-white font-bold text-lg">3</span>
                  </div>
                  <p className="text-white text-sm">Wait for the draw date</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-white font-bold text-lg">4</span>
                  </div>
                  <p className="text-white text-sm">Win amazing prizes!</p>
                </div>
              </div>

              <Link href="/">
                <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100 font-semibold">
                  Start Taking Quizzes
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
