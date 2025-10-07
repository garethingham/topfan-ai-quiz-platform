"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Crown, Trophy, Clock, MapPin, Calendar, Users, Star, Ticket, Gift, Music, ArrowLeft, ExternalLink, Share2, AlertCircle } from "lucide-react"
import { MobileNav } from "@/components/ui/mobile-nav"

// Import the same raffle data structure from the main raffles page
const rafflesData = {
  "ibiza-vip": {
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
    detailedPrize: {
      items: [
        "3-night luxury accommodation at 5-star hotel",
        "VIP access to Pacha, Amnesia, and Ushuaïa",
        "Private transfers from airport to venues",
        "Backstage meet & greets with DJs",
        "Complimentary drinks at all venues",
        "Return flights from major UK airports",
        "£500 spending money",
        "Professional photos with DJs"
      ],
      dates: "March 15-18, 2025",
      includes: "Flights, accommodation, transfers, VIP access",
      excludes: "Travel insurance, meals (except welcome dinner)"
    },
    rules: [
      "Must be 18+ to enter and travel",
      "Trip dates: March 15-18, 2025 (non-negotiable)",
      "Flights from London, Manchester, Birmingham, or Edinburgh",
      "Non-transferable prize - winner must travel",
      "Valid passport required for Spain travel",
      "Winner announced January 16, 2025",
      "Must confirm travel within 48 hours of winning",
      "Alternative cash prize not available"
    ],
    sponsors: ["Pacha Ibiza", "Ushuaïa Beach Hotel", "Ibiza Tourism Board"],
    terms: "Full terms and conditions available upon request. Winner responsible for travel insurance.",
    drawDetails: {
      method: "Random number generator",
      location: "Live on Top Fan AI website",
      time: "6:00 PM GMT, January 15, 2025",
      announcement: "Winner notified within 24 hours"
    }
  },
  "vegas-edc": {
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
    detailedPrize: {
      items: [
        "3-day EDC Las Vegas VIP passes",
        "4-night luxury suite at MGM Grand",
        "Return flights from UK",
        "VIP shuttle to festival grounds",
        "Exclusive artist meet & greets",
        "VIP viewing areas and bars",
        "$1,000 USD spending money",
        "Photo package with festival highlights"
      ],
      dates: "May 16-18, 2025",
      includes: "Flights, accommodation, VIP passes, transfers",
      excludes: "Travel insurance, additional meals, casino spending"
    },
    rules: [
      "Must be 21+ for Las Vegas travel",
      "Festival dates: May 16-18, 2025",
      "4 nights accommodation (May 15-19, 2025)",
      "Return flights included from major UK airports",
      "Valid passport and ESTA required for USA",
      "Winner announced January 21, 2025",
      "Must confirm travel within 72 hours",
      "Prize cannot be exchanged for cash equivalent"
    ],
    sponsors: ["EDC Las Vegas", "MGM Grand", "Insomniac Events"],
    terms: "Subject to festival terms and conditions. Must comply with venue rules.",
    drawDetails: {
      method: "Verified random selection",
      location: "Live streaming on Top Fan AI",
      time: "6:00 PM GMT, January 20, 2025",
      announcement: "Winner contacted immediately after draw"
    }
  }
  // Add more detailed raffle data as needed
}

export default function RaffleDetailPage() {
  const params = useParams()
  const raffleId = params?.raffleId as string
  const [raffle, setRaffle] = useState<any>(null)
  const [userPoints, setUserPoints] = useState(0)
  const [userTickets, setUserTickets] = useState(0)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [timeUntilDraw, setTimeUntilDraw] = useState("")

  useEffect(() => {
    // Find raffle data
    const foundRaffle = rafflesData[raffleId as keyof typeof rafflesData]
    setRaffle(foundRaffle || null)

    // Check login status
    const sessionId = localStorage.getItem('sessionId')
    if (sessionId) {
      setIsLoggedIn(true)
      setUserPoints(150) // Mock data
      setUserTickets(Math.floor(Math.random() * 5)) // Mock user tickets for this raffle
    }

    // Update countdown timer
    if (foundRaffle && foundRaffle.drawDate !== "Daily at 6 PM") {
      const updateCountdown = () => {
        const now = new Date()
        const draw = new Date(foundRaffle.drawDate)
        const diff = draw.getTime() - now.getTime()

        if (diff <= 0) {
          setTimeUntilDraw("Draw completed")
          return
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24))
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

        setTimeUntilDraw(`${days}d ${hours}h ${minutes}m`)
      }

      updateCountdown()
      const interval = setInterval(updateCountdown, 60000) // Update every minute
      return () => clearInterval(interval)
    } else {
      setTimeUntilDraw("Daily at 6 PM")
    }
  }, [raffleId])

  const handleEnterRaffle = () => {
    if (!isLoggedIn) {
      window.location.href = '/login'
      return
    }

    if (userPoints < raffle.ticketCost) {
      alert(`You need ${raffle.ticketCost} points to enter this raffle. You have ${userPoints} points.`)
      return
    }

    setUserPoints(prev => prev - raffle.ticketCost)
    setUserTickets(prev => prev + 1)
    alert(`Successfully entered raffle! You now have ${userTickets + 1} tickets for this raffle.`)
  }

  const shareRaffle = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${raffle.name} - Top Fan AI`,
          text: `Check out this amazing raffle: ${raffle.name}!`,
          url: window.location.href
        })
      } catch (error) {
        console.log('Error sharing:', error)
      }
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert('Link copied to clipboard!')
    }
  }

  if (!raffle) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <Card className="bg-black/50 border-gray-700">
          <CardContent className="pt-8 pb-8 text-center">
            <Gift className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Raffle Not Found</h2>
            <p className="text-gray-400 mb-4">Sorry, we couldn't find that raffle.</p>
            <Link href="/raffles">
              <Button className="bg-yellow-400 text-black hover:bg-yellow-500">
                Back to Raffles
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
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
                <p className="text-xs md:text-sm text-gray-400 hidden sm:block">Raffle Details</p>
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
              <Button variant="ghost" size="sm" className="text-white hover:text-green-400 hover:bg-gray-800/50">
                All Raffles
              </Button>
            </Link>
            {isLoggedIn && (
              <div className="text-white text-sm bg-gray-800 px-3 py-1 rounded-full">
                {userPoints} points
              </div>
            )}
          </div>

          {/* Mobile Navigation */}
          <div className="lg:hidden">
            <MobileNav />
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 py-8 md:py-12">
        <div className="max-w-4xl mx-auto">
          {/* Breadcrumb */}
          <div className="flex items-center space-x-2 text-sm text-gray-400 mb-6">
            <Link href="/" className="hover:text-yellow-400">Home</Link>
            <span>/</span>
            <Link href="/raffles" className="hover:text-yellow-400">Raffles</Link>
            <span>/</span>
            <span className="text-white">{raffle.name}</span>
          </div>

          {/* Back Button */}
          <Link href="/raffles">
            <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white mb-6">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Raffles
            </Button>
          </Link>

          {/* Raffle Header */}
          <div className="text-center mb-8">
            <div className="text-6xl md:text-8xl mb-4">{raffle.image}</div>
            <div className="flex items-center justify-center mb-4">
              <h1 className="text-3xl md:text-5xl font-bold text-white">{raffle.name}</h1>
              {raffle.featured && (
                <Badge className="ml-3 bg-yellow-400 text-black">
                  <Star className="h-3 w-3 mr-1" />
                  Featured
                </Badge>
              )}
            </div>
            <p className="text-lg text-gray-300 mb-4">{raffle.longDescription}</p>
            <div className="text-2xl font-bold text-green-400 mb-6">{raffle.prize}</div>

            {/* Key Info */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center">
                <MapPin className="h-6 w-6 text-blue-400 mx-auto mb-2" />
                <div className="text-white font-semibold">{raffle.location}</div>
                <div className="text-gray-400 text-sm">Location</div>
              </div>
              <div className="text-center">
                <Clock className="h-6 w-6 text-orange-400 mx-auto mb-2" />
                <div className="text-white font-semibold">{timeUntilDraw}</div>
                <div className="text-gray-400 text-sm">Time Left</div>
              </div>
              <div className="text-center">
                <Ticket className="h-6 w-6 text-purple-400 mx-auto mb-2" />
                <div className="text-white font-semibold">{raffle.ticketCost} points</div>
                <div className="text-gray-400 text-sm">Entry Cost</div>
              </div>
              <div className="text-center">
                <Users className="h-6 w-6 text-green-400 mx-auto mb-2" />
                <div className="text-white font-semibold">{raffle.soldTickets}/{raffle.maxTickets}</div>
                <div className="text-gray-400 text-sm">Tickets Sold</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-700 rounded-full h-3 mb-6">
              <div
                className="bg-gradient-to-r from-yellow-400 to-orange-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${(raffle.soldTickets / raffle.maxTickets) * 100}%` }}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Button
                onClick={handleEnterRaffle}
                size="lg"
                className="bg-yellow-400 text-black hover:bg-yellow-500 font-semibold px-8"
                disabled={!isLoggedIn || raffle.soldTickets >= raffle.maxTickets}
              >
                <Ticket className="h-5 w-5 mr-2" />
                {!isLoggedIn ? 'Sign In to Enter' :
                 raffle.soldTickets >= raffle.maxTickets ? 'Sold Out' :
                 `Enter for ${raffle.ticketCost} points`}
              </Button>
              <Button
                onClick={shareRaffle}
                size="lg"
                variant="outline"
                className="border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-white"
              >
                <Share2 className="h-5 w-5 mr-2" />
                Share Raffle
              </Button>
            </div>

            {/* User's Tickets */}
            {userTickets > 0 && (
              <Card className="bg-green-600/20 border-green-600 max-w-md mx-auto mb-8">
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center justify-center text-green-400">
                    <Ticket className="h-5 w-5 mr-2" />
                    <span className="font-semibold">You have {userTickets} ticket{userTickets !== 1 ? 's' : ''} for this raffle</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Prize Details */}
          <Card className="bg-black/50 border-gray-700 mb-8">
            <CardHeader>
              <CardTitle className="text-white text-xl flex items-center">
                <Gift className="h-6 w-6 mr-3 text-green-400" />
                What You'll Win
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-white font-semibold mb-3">Prize Package Includes:</h3>
                <ul className="space-y-2">
                  {raffle.detailedPrize.items.map((item: string, index: number) => (
                    <li key={index} className="flex items-start text-gray-300">
                      <Star className="h-4 w-4 text-yellow-400 mr-3 mt-0.5 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-white font-semibold mb-2">Includes:</h4>
                  <p className="text-gray-300 text-sm">{raffle.detailedPrize.includes}</p>
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-2">Excludes:</h4>
                  <p className="text-gray-300 text-sm">{raffle.detailedPrize.excludes}</p>
                </div>
              </div>

              <div>
                <h4 className="text-white font-semibold mb-2">Sponsored by:</h4>
                <div className="flex flex-wrap gap-2">
                  {raffle.sponsors.map((sponsor: string) => (
                    <Badge key={sponsor} variant="outline" className="border-blue-400 text-blue-400">
                      {sponsor}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Draw Details */}
          <Card className="bg-black/50 border-gray-700 mb-8">
            <CardHeader>
              <CardTitle className="text-white text-xl flex items-center">
                <Calendar className="h-6 w-6 mr-3 text-blue-400" />
                Draw Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-white font-semibold mb-2">Draw Date & Time:</h4>
                  <p className="text-gray-300">{raffle.drawDetails.time}</p>
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-2">Selection Method:</h4>
                  <p className="text-gray-300">{raffle.drawDetails.method}</p>
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-2">Draw Location:</h4>
                  <p className="text-gray-300">{raffle.drawDetails.location}</p>
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-2">Winner Notification:</h4>
                  <p className="text-gray-300">{raffle.drawDetails.announcement}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rules & Terms */}
          <Card className="bg-black/50 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white text-xl flex items-center">
                <AlertCircle className="h-6 w-6 mr-3 text-orange-400" />
                Rules & Terms
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="text-white font-semibold mb-3">Entry Rules:</h4>
                <ul className="space-y-2">
                  {raffle.rules.map((rule: string, index: number) => (
                    <li key={index} className="flex items-start text-gray-300 text-sm">
                      <div className="w-2 h-2 bg-orange-400 rounded-full mr-3 mt-2 flex-shrink-0" />
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-gray-800/50 p-4 rounded-lg">
                <p className="text-gray-400 text-xs">
                  <strong>Important:</strong> {raffle.terms}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
