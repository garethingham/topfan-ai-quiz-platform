"use client"

import { useEffect, useRef, useCallback } from 'react'

interface SwipeConfig {
  threshold?: number // Minimum distance for swipe
  velocity?: number  // Minimum velocity for swipe
  preventDefaultTouchmoveEvent?: boolean
  deltaThreshold?: number // Minimum delta for direction detection
}

interface SwipeHandlers {
  onSwipeLeft?: () => void
  onSwipeRight?: () => void
  onSwipeUp?: () => void
  onSwipeDown?: () => void
  onSwipeStart?: (e: TouchEvent | MouseEvent) => void
  onSwipeMove?: (e: TouchEvent | MouseEvent, deltaX: number, deltaY: number) => void
  onSwipeEnd?: () => void
}

interface TouchPoint {
  x: number
  y: number
  time: number
}

export function useSwipeGestures(
  handlers: SwipeHandlers,
  config: SwipeConfig = {}
) {
  const {
    threshold = 50,
    velocity = 0.3,
    preventDefaultTouchmoveEvent = true,
    deltaThreshold = 10
  } = config

  const startPoint = useRef<TouchPoint | null>(null)
  const isDragging = useRef(false)
  const elementRef = useRef<HTMLDivElement | null>(null)

  const handleStart = useCallback((e: TouchEvent | MouseEvent) => {
    const touch = 'touches' in e ? e.touches[0] : e
    if (!touch) return

    startPoint.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now()
    }
    isDragging.current = true
    handlers.onSwipeStart?.(e)
  }, [handlers])

  const handleMove = useCallback((e: TouchEvent | MouseEvent) => {
    if (!isDragging.current || !startPoint.current) return

    const touch = 'touches' in e ? e.touches[0] : e
    if (!touch) return

    const deltaX = touch.clientX - startPoint.current.x
    const deltaY = touch.clientY - startPoint.current.y

    // Call move handler with delta values
    handlers.onSwipeMove?.(e, deltaX, deltaY)

    // Prevent scrolling during horizontal swipes
    if (preventDefaultTouchmoveEvent && Math.abs(deltaX) > deltaThreshold) {
      e.preventDefault()
    }
  }, [handlers, preventDefaultTouchmoveEvent, deltaThreshold])

  const handleEnd = useCallback((e: TouchEvent | MouseEvent) => {
    if (!isDragging.current || !startPoint.current) {
      isDragging.current = false
      return
    }

    const touch = 'changedTouches' in e ? e.changedTouches[0] : e
    if (!touch) return

    const endPoint = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now()
    }

    const deltaX = endPoint.x - startPoint.current.x
    const deltaY = endPoint.y - startPoint.current.y
    const deltaTime = endPoint.time - startPoint.current.time
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)
    const swipeVelocity = distance / deltaTime

    // Determine swipe direction and trigger handlers
    if (distance >= threshold && swipeVelocity >= velocity) {
      const absX = Math.abs(deltaX)
      const absY = Math.abs(deltaY)

      if (absX > absY) {
        // Horizontal swipe
        if (deltaX > 0) {
          handlers.onSwipeRight?.()
        } else {
          handlers.onSwipeLeft?.()
        }
      } else {
        // Vertical swipe
        if (deltaY > 0) {
          handlers.onSwipeDown?.()
        } else {
          handlers.onSwipeUp?.()
        }
      }
    }

    isDragging.current = false
    startPoint.current = null
    handlers.onSwipeEnd?.()
  }, [handlers, threshold, velocity])

  // Set up event listeners
  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    // Touch events for mobile
    element.addEventListener('touchstart', handleStart, { passive: false })
    element.addEventListener('touchmove', handleMove, { passive: false })
    element.addEventListener('touchend', handleEnd, { passive: true })

    // Mouse events for desktop (optional)
    element.addEventListener('mousedown', handleStart)
    element.addEventListener('mousemove', handleMove)
    element.addEventListener('mouseup', handleEnd)
    element.addEventListener('mouseleave', handleEnd)

    return () => {
      element.removeEventListener('touchstart', handleStart)
      element.removeEventListener('touchmove', handleMove)
      element.removeEventListener('touchend', handleEnd)
      element.removeEventListener('mousedown', handleStart)
      element.removeEventListener('mousemove', handleMove)
      element.removeEventListener('mouseup', handleEnd)
      element.removeEventListener('mouseleave', handleEnd)
    }
  }, [handleStart, handleMove, handleEnd])

  return elementRef
}

// Specialized hook for quiz navigation
export function useQuizSwipeNavigation(
  onPrevious: () => void,
  onNext: () => void,
  onShowHint?: () => void
) {
  return useSwipeGestures({
    onSwipeLeft: onNext,
    onSwipeRight: onPrevious,
    onSwipeUp: onShowHint,
    onSwipeStart: () => {
      // Add haptic feedback if available
      if ('vibrate' in navigator) {
        navigator.vibrate(10)
      }
    }
  }, {
    threshold: 60,
    velocity: 0.4,
    preventDefaultTouchmoveEvent: true
  })
}

// Hook for pull-to-refresh functionality
export function usePullToRefresh(
  onRefresh: () => Promise<void> | void,
  config: { threshold?: number; enabled?: boolean } = {}
) {
  const { threshold = 100, enabled = true } = config
  const isRefreshing = useRef(false)
  const startY = useRef(0)
  const elementRef = useRef<HTMLDivElement | null>(null)

  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (!enabled || isRefreshing.current) return

    const touch = e.touches[0]
    if (touch) {
      startY.current = touch.clientY
    }
  }, [enabled])

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!enabled || isRefreshing.current || !startY.current) return

    const touch = e.touches[0]
    if (!touch) return

    const deltaY = touch.clientY - startY.current
    const scrollTop = elementRef.current?.scrollTop || window.scrollY

    // Only trigger when at top of page and pulling down
    if (scrollTop === 0 && deltaY > 0) {
      // Add visual feedback here (like changing background color)
      if (deltaY > threshold) {
        // Visual indication that refresh will trigger
        if (elementRef.current) {
          elementRef.current.style.background = 'rgba(34, 197, 94, 0.1)'
        }
      }
    }
  }, [enabled, threshold])

  const handleTouchEnd = useCallback(async (e: TouchEvent) => {
    if (!enabled || isRefreshing.current || !startY.current) return

    const touch = e.changedTouches[0]
    if (!touch) return

    const deltaY = touch.clientY - startY.current
    const scrollTop = elementRef.current?.scrollTop || window.scrollY

    // Reset visual feedback
    if (elementRef.current) {
      elementRef.current.style.background = ''
    }

    // Trigger refresh if conditions are met
    if (scrollTop === 0 && deltaY > threshold) {
      isRefreshing.current = true

      // Add haptic feedback
      if ('vibrate' in navigator) {
        navigator.vibrate(50)
      }

      try {
        await onRefresh()
      } catch (error) {
        console.error('Refresh error:', error)
      } finally {
        isRefreshing.current = false
        startY.current = 0
      }
    }

    startY.current = 0
  }, [enabled, threshold, onRefresh])

  useEffect(() => {
    const element = elementRef.current || document.body

    element.addEventListener('touchstart', handleTouchStart, { passive: true })
    element.addEventListener('touchmove', handleTouchMove, { passive: true })
    element.addEventListener('touchend', handleTouchEnd, { passive: true })

    return () => {
      element.removeEventListener('touchstart', handleTouchStart)
      element.removeEventListener('touchmove', handleTouchMove)
      element.removeEventListener('touchend', handleTouchEnd)
    }
  }, [handleTouchStart, handleTouchMove, handleTouchEnd])

  return { elementRef, isRefreshing: isRefreshing.current }
}
