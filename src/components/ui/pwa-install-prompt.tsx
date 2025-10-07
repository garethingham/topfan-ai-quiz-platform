"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Crown, Download, X, Smartphone } from "lucide-react"

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
  prompt(): Promise<void>
}

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [canInstall, setCanInstall] = useState(false)

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true)
      return
    }

    // Check if iOS Safari
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    setIsIOS(iOS)

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      const promptEvent = e as BeforeInstallPromptEvent
      setDeferredPrompt(promptEvent)
      setCanInstall(true)

      // Show prompt after user has spent some time on the site
      setTimeout(() => {
        if (!localStorage.getItem('pwa-prompt-dismissed')) {
          setShowPrompt(true)
        }
      }, 10000) // Show after 10 seconds
    }

    // Listen for app installed event
    const handleAppInstalled = () => {
      setIsInstalled(true)
      setShowPrompt(false)
      setDeferredPrompt(null)
      console.log('✅ PWA was installed')
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) return

    try {
      await deferredPrompt.prompt()
      const choiceResult = await deferredPrompt.userChoice

      if (choiceResult.outcome === 'accepted') {
        console.log('✅ User accepted the install prompt')
      } else {
        console.log('❌ User dismissed the install prompt')
      }

      setDeferredPrompt(null)
      setShowPrompt(false)
    } catch (error) {
      console.error('❌ Install prompt error:', error)
    }
  }

  const handleDismiss = () => {
    setShowPrompt(false)
    localStorage.setItem('pwa-prompt-dismissed', 'true')
    // Allow showing again after 7 days
    setTimeout(() => {
      localStorage.removeItem('pwa-prompt-dismissed')
    }, 7 * 24 * 60 * 60 * 1000)
  }

  const handleIOSInstall = () => {
    setShowPrompt(false)
    // Show iOS install instructions
    alert(`To install Top Fan AI:

1. Tap the Share button 📤
2. Scroll down and tap "Add to Home Screen"
3. Tap "Add" to install the app

Enjoy the app-like experience!`)
  }

  // Don't show if already installed or user dismissed
  if (isInstalled || !showPrompt) {
    return null
  }

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
        {/* Install Prompt Card */}
        <Card className="w-full max-w-md bg-gradient-to-r from-purple-600 to-blue-600 border-none animate-in slide-in-from-bottom-4 duration-300">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center">
                <div className="bg-yellow-400 rounded-full p-2 mr-3">
                  <Crown className="h-6 w-6 text-black" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg">Install Top Fan AI</h3>
                  <p className="text-white/80 text-sm">Get the app experience!</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDismiss}
                className="text-white/60 hover:text-white hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="mb-6">
              <div className="flex items-center text-white/90 text-sm mb-3">
                <Smartphone className="h-4 w-4 mr-2 text-yellow-400" />
                <span>Benefits of installing:</span>
              </div>
              <ul className="text-white/80 text-sm space-y-1 ml-6">
                <li>• Faster loading and offline access</li>
                <li>• Native app-like experience</li>
                <li>• Quick access from home screen</li>
                <li>• Push notifications for competitions</li>
              </ul>
            </div>

            <div className="space-y-3">
              {isIOS ? (
                <Button
                  onClick={handleIOSInstall}
                  className="w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Install Instructions
                </Button>
              ) : canInstall ? (
                <Button
                  onClick={handleInstallClick}
                  className="w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Install App
                </Button>
              ) : (
                <div className="text-center text-white/60 text-sm">
                  Installation not available on this device
                </div>
              )}

              <Button
                onClick={handleDismiss}
                variant="ghost"
                className="w-full text-white/80 hover:text-white hover:bg-white/10"
              >
                Maybe Later
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}

// Compact install button for header/navigation
export function PWAInstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [canInstall, setCanInstall] = useState(false)

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true)
      return
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      const promptEvent = e as BeforeInstallPromptEvent
      setDeferredPrompt(promptEvent)
      setCanInstall(true)
    }

    const handleAppInstalled = () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return

    try {
      await deferredPrompt.prompt()
      const choiceResult = await deferredPrompt.userChoice
      setDeferredPrompt(null)
    } catch (error) {
      console.error('Install error:', error)
    }
  }

  if (isInstalled || !canInstall) {
    return null
  }

  return (
    <Button
      onClick={handleInstall}
      size="sm"
      variant="outline"
      className="hidden sm:flex border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black"
    >
      <Download className="h-3 w-3 mr-1" />
      Install
    </Button>
  )
}
