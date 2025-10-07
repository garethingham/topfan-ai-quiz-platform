"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Crown, Wifi, RefreshCw, Home, Play } from "lucide-react"

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
      <div className="px-4 md:px-6 py-8">
        <div className="max-w-md mx-auto">
          <Card className="bg-black/50 border-gray-700 text-center">
            <CardHeader>
              <div className="flex justify-center mb-4">
                <div className="relative">
                  <Crown className="h-16 w-16 text-yellow-400" />
                  <div className="absolute -bottom-2 -right-2 bg-red-500 rounded-full p-1">
                    <Wifi className="h-4 w-4 text-white" strokeWidth={3} />
                  </div>
                </div>
              </div>
              <CardTitle className="text-2xl text-white mb-2">You're Offline</CardTitle>
              <p className="text-gray-400">
                It looks like you've lost your internet connection. Don't worry, you can still browse some content!
              </p>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Offline Features */}
              <div className="bg-gray-800/50 rounded-lg p-4">
                <h3 className="text-white font-semibold mb-3 flex items-center">
                  <Play className="h-4 w-4 mr-2 text-yellow-400" />
                  Available Offline
                </h3>
                <ul className="text-gray-300 text-sm space-y-2">
                  <li>• Browse cached quiz questions</li>
                  <li>• View saved leaderboard results</li>
                  <li>• Access your profile information</li>
                  <li>• Review quiz history</li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <Button
                  onClick={() => window.location.reload()}
                  className="w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Try Again
                </Button>

                <Link href="/" className="block">
                  <Button
                    variant="outline"
                    className="w-full border-gray-600 text-white hover:bg-gray-800"
                  >
                    <Home className="h-4 w-4 mr-2" />
                    Go to Homepage
                  </Button>
                </Link>
              </div>

              {/* Connection Tips */}
              <div className="text-xs text-gray-500 border-t border-gray-700 pt-4">
                <p className="mb-2">💡 <strong>Tips to get back online:</strong></p>
                <ul className="text-left space-y-1">
                  <li>• Check your WiFi connection</li>
                  <li>• Try switching to mobile data</li>
                  <li>• Move to an area with better signal</li>
                  <li>• Restart your browser</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
