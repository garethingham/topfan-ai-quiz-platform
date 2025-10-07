"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Crown, Trophy, Target, Award, Sword, Menu, X } from "lucide-react"

interface MobileNavProps {
  className?: string
}

export function MobileNav({ className }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false)

  const toggleMenu = () => setIsOpen(!isOpen)

  const closeMenu = () => setIsOpen(false)

  return (
    <div className={`lg:hidden ${className}`}>
      {/* Burger Menu Button - Optimized for mobile touch */}
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleMenu}
        aria-label={isOpen ? "Close menu" : "Open menu"}
        className="text-white hover:text-yellow-400 hover:bg-gray-800/50 p-3 touch-manipulation min-h-[44px] min-w-[44px]"
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={closeMenu}
          />

          {/* Menu Panel - Optimized for mobile */}
          <div className="fixed top-0 right-0 h-full w-80 sm:w-64 bg-gradient-to-b from-slate-900 to-purple-900 border-l border-gray-700 z-50 transform transition-transform duration-300 ease-in-out">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <div className="flex items-center">
                <Crown className="h-6 w-6 text-yellow-400 mr-3" />
                <span className="text-white font-bold text-lg">Top Fan AI</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={closeMenu}
                aria-label="Close menu"
                className="text-white hover:text-yellow-400 p-2 touch-manipulation min-h-[44px] min-w-[44px]"
              >
                <X className="h-6 w-6" />
              </Button>
            </div>

            <nav className="p-6 space-y-3">
              <Link href="/raffles" onClick={closeMenu}>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-white hover:text-green-400 hover:bg-gray-800/50 py-4 text-base touch-manipulation"
                >
                  <Award className="h-5 w-5 mr-4" />
                  Raffles
                </Button>
              </Link>

              <Link href="/leaderboard" onClick={closeMenu}>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-white hover:text-yellow-400 hover:bg-gray-800/50 py-4 text-base touch-manipulation"
                >
                  <Trophy className="h-5 w-5 mr-4" />
                  Leaderboard
                </Button>
              </Link>

              <Link href="/raffles" onClick={closeMenu}>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-white hover:text-purple-400 hover:bg-gray-800/50 py-4 text-base touch-manipulation"
                >
                  <Sword className="h-5 w-5 mr-4" />
                  Enter Raffles
                </Button>
              </Link>

              <Link href="/dashboard" onClick={closeMenu}>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-white hover:text-purple-400 hover:bg-gray-800/50 py-4 text-base touch-manipulation"
                >
                  <Target className="h-5 w-5 mr-4" />
                  Dashboard
                </Button>
              </Link>

              <div className="border-t border-gray-700 pt-6 mt-6 space-y-3">
                <Link href="/login" onClick={closeMenu}>
                  <Button className="w-full bg-yellow-400 text-black hover:bg-yellow-500 py-4 text-base font-semibold touch-manipulation">
                    Sign In
                  </Button>
                </Link>

                <Link href="/register" onClick={closeMenu}>
                  <Button
                    variant="outline"
                    className="w-full bg-gray-800 text-yellow-400 border-yellow-400 hover:bg-gray-700 py-4 text-base font-semibold touch-manipulation"
                  >
                    Get Started
                  </Button>
                </Link>
              </div>
            </nav>
          </div>
        </>
      )}
    </div>
  )
}
