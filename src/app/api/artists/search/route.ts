import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 30

// Simple in-memory cache for production
const cache = new Map<string, { data: any; timestamp: number }>()
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

// Extended mock artists with real data structure for fallback
const mockArtists = [
  {
    id: "taylor-swift",
    name: "Taylor Swift",
    image: "https://i.scdn.co/image/ab6761610000e5eb859e4c14fa59296c8649e0e4",
    genres: ["Pop", "Country", "Singer-songwriter"],
    popularity: 100,
    followers: 92500000,
    verified: true
  },
  {
    id: "the-weeknd",
    name: "The Weeknd",
    image: "https://i.scdn.co/image/ab6761610000e5eb214f3cf1cbe7139c1e26ffbb",
    genres: ["R&B", "Pop", "Alternative R&B"],
    popularity: 98,
    followers: 37800000,
    verified: true
  },
  {
    id: "drake",
    name: "Drake",
    image: "https://i.scdn.co/image/ab6761610000e5eb4293385d324db8558179afd9",
    genres: ["Hip Hop", "Rap", "Pop Rap"],
    popularity: 99,
    followers: 45200000,
    verified: true
  },
  {
    id: "billie-eilish",
    name: "Billie Eilish",
    image: "https://i.scdn.co/image/ab6761610000e5eb6ce6bb7bf435d186d7c31a91",
    genres: ["Pop", "Alternative", "Electropop"],
    popularity: 97,
    followers: 39400000,
    verified: true
  },
  {
    id: "bad-bunny",
    name: "Bad Bunny",
    image: "https://i.scdn.co/image/ab6761610000e5eb1f5a00d6f1d1dde1db2c2677",
    genres: ["Reggaeton", "Latin Trap", "Latin"],
    popularity: 96,
    followers: 42100000,
    verified: true
  },
  {
    id: "ariana-grande",
    name: "Ariana Grande",
    image: "https://i.scdn.co/image/ab6761610000e5eb569d6b726a5fef0effa95667",
    genres: ["Pop", "R&B"],
    popularity: 95,
    followers: 35800000,
    verified: true
  },
  {
    id: "carl-cox",
    name: "Carl Cox",
    image: "https://i.scdn.co/image/ab6761610000e5ebe8b066f70c206551210d902b",
    genres: ["Techno", "House", "Electronic"],
    popularity: 75,
    followers: 285000,
    verified: true
  },
  {
    id: "skepta",
    name: "Skepta",
    image: "https://i.scdn.co/image/ab6761610000e5eb3178f76b0c032a5b4ad9a5d5",
    genres: ["Grime", "UK Rap", "Hip Hop"],
    popularity: 82,
    followers: 965000,
    verified: true
  },
  {
    id: "dua-lipa",
    name: "Dua Lipa",
    image: "https://i.scdn.co/image/ab6761610000e5eb6e835a500e543b5cde0b81cc",
    genres: ["Pop", "Dance Pop"],
    popularity: 94,
    followers: 31200000,
    verified: true
  },
  {
    id: "kendrick-lamar",
    name: "Kendrick Lamar",
    image: "https://i.scdn.co/image/ab6761610000e5eb73ee8d7a99d67d1e8dad59b8",
    genres: ["Hip Hop", "Rap", "West Coast Hip Hop"],
    popularity: 93,
    followers: 28900000,
    verified: true
  }
]

// Function to search Spotify for artists
async function searchSpotifyArtists(query: string) {
  try {
    const clientId = process.env.SPOTIFY_CLIENT_ID
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET

    if (!clientId || !clientSecret) {
      throw new Error('Spotify credentials not configured')
    }

    // Get Spotify access token with timeout
    const tokenResponse = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`
      },
      body: 'grant_type=client_credentials',
      timeout: 5000 // 5 second timeout
    })

    if (!tokenResponse.ok) {
      throw new Error('Failed to get Spotify token')
    }

    const tokenData = await tokenResponse.json()
    const accessToken = tokenData.access_token

    // Search for artists with timeout
    const searchResponse = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=artist&limit=10`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        },
        signal: AbortSignal.timeout(8000) // 8 second timeout
      }
    )

    if (!searchResponse.ok) {
      throw new Error('Spotify search failed')
    }

    const searchData = await searchResponse.json()

    // Transform Spotify data to our format
    const artists = searchData.artists.items.map((artist: any) => ({
      id: artist.id,
      name: artist.name,
      image: artist.images?.[0]?.url || null,
      genres: artist.genres || [],
      popularity: artist.popularity || 0,
      followers: artist.followers?.total || 0,
      verified: artist.popularity > 50 // Use popularity as a proxy for verification
    }))

    return { artists, source: 'spotify' }
  } catch (error) {
    console.error('Spotify search error:', error)
    throw error
  }
}

// Cache helper functions
function getCachedData(key: string) {
  const cached = cache.get(key)
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data
  }
  return null
}

function setCachedData(key: string, data: any) {
  cache.set(key, { data, timestamp: Date.now() })
  // Clean up old cache entries (simple cleanup)
  if (cache.size > 100) {
    const oldestKey = cache.keys().next().value
    cache.delete(oldestKey)
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')

    if (!query || query.length < 1) {
      return NextResponse.json({ artists: [], source: 'none', message: 'No query provided' })
    }

    // Check cache first for performance
    const cacheKey = `search:${query.toLowerCase()}`
    const cachedResult = getCachedData(cacheKey)
    if (cachedResult) {
      return NextResponse.json({
        ...cachedResult,
        source: cachedResult.source + '-cached',
        message: `${cachedResult.message} (cached)`
      })
    }

    // Try Spotify search first
    try {
      const spotifyResult = await searchSpotifyArtists(query)
      const response = {
        artists: spotifyResult.artists,
        total: spotifyResult.artists.length,
        source: 'spotify',
        message: `Found ${spotifyResult.artists.length} artists from Spotify`
      }

      // Cache the successful result
      setCachedData(cacheKey, response)

      return NextResponse.json(response)
    } catch (spotifyError) {
      console.log('Spotify search failed, using fallback:', spotifyError)
    }

    // Fallback to mock data
    const filteredArtists = mockArtists.filter(artist =>
      artist.name.toLowerCase().includes(query.toLowerCase())
    )

    const fallbackResponse = {
      artists: filteredArtists.slice(0, 10),
      total: filteredArtists.length,
      source: 'fallback',
      message: `Found ${filteredArtists.length} artists from fallback data`
    }

    // Cache the fallback result too
    setCachedData(cacheKey, fallbackResponse)

    return NextResponse.json(fallbackResponse)

  } catch (error) {
    console.error('Artist search error:', error)
    return NextResponse.json(
      {
        error: 'Failed to search artists',
        artists: [],
        source: 'error'
      },
      { status: 500 }
    )
  }
}
