"use client"

import { useEffect, useState } from "react"

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(onComplete, 500)
    }, 2500)

    return () => clearTimeout(timer)
  }, [onComplete])

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-red-600 to-red-500 flex flex-col items-center justify-center overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full opacity-10 animate-float-slow"></div>
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-white rounded-full opacity-10 animate-float-medium"></div>
        <div className="absolute top-1/2 right-10 w-24 h-24 bg-white rounded-full opacity-10 animate-float-fast"></div>
      </div>

      <div className="relative z-10 text-center animate-fade-in-up">
        <div className="mb-8 animate-scale-in">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white rounded-full shadow-2xl">
            <span className="text-5xl font-bold text-red-600">FD</span>
          </div>
        </div>

        <h1 className="text-5xl font-bold text-white mb-4 animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
          Frases Diárias
        </h1>

        <p className="text-xl text-white opacity-90 mb-8 animate-fade-in-up" style={{ animationDelay: "0.4s" }}>
          Bem-vinda, Victoria!
        </p>

        <div className="flex justify-center gap-2 animate-fade-in-up" style={{ animationDelay: "0.6s" }}>
          <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: "0s" }}></div>
          <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
          <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
        </div>
      </div>
    </div>
  )
}
