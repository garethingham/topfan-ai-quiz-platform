import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Crown, ArrowLeft, Sword } from "lucide-react"

export default function BattlePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="px-4 md:px-6 py-4 border-b border-gray-700">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/" className="flex items-center text-white hover:text-yellow-400">
            <ArrowLeft className="h-4 w-4 mr-2" />
            <Crown className="h-5 w-5 md:h-6 md:w-6 mr-2" />
            <span className="text-lg md:text-xl font-bold">Top Fan AI</span>
          </Link>
        </div>
      </div>
      <div className="px-4 md:px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
              <Sword className="h-12 w-12 inline mr-4 text-purple-400" />
              Battle Arena
            </h1>
            <p className="text-xl text-gray-300">Challenge friends in real-time music quiz battles!</p>
          </div>
          <Card className="bg-black/50 border-gray-700 text-center py-16">
            <CardContent>
              <div className="text-6xl mb-4">⚔️</div>
              <h2 className="text-2xl font-bold text-white mb-4">Battle Mode Coming Soon!</h2>
              <p className="text-gray-400 mb-6">Real-time multiplayer battles are being developed.</p>
              <Link href="/"><Button className="bg-purple-600 text-white hover:bg-purple-700"><Sword className="h-4 w-4 mr-2" />Back to Home</Button></Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
