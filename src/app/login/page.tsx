import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Crown, ArrowLeft } from "lucide-react"

export default function LoginPage() {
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
        <div className="max-w-md mx-auto">
          <Card className="bg-black/50 border-gray-700">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-white">Sign In to Top Fan AI</CardTitle>
              <p className="text-gray-400">Welcome back! Sign in to access your account</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email or Username</label>
                <input type="text" className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400" placeholder="Enter your email or username" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                <input type="password" className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400" placeholder="Enter your password" />
              </div>
              <Button className="w-full bg-yellow-400 text-black hover:bg-yellow-500">Sign In</Button>
              <div className="text-center space-y-2">
                <p className="text-gray-400">Don't have an account? <Link href="/register" className="text-yellow-400 hover:underline">Sign up here</Link></p>
                <Link href="/" className="text-gray-400 hover:text-yellow-400 text-sm">Back to Home</Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
