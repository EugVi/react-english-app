"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { History, Trash2 } from "lucide-react"
import SplashScreen from "@/components/splash-screen"

interface Phrase {
  id: string
  english: string
  pronunciation?: string
  translation?: string
}

export default function App() {
  const [phrases, setPhrases] = useState<Phrase[]>([])
  const [englishInput, setEnglishInput] = useState("")
  const [pronunciationInput, setPronunciationInput] = useState("")
  const [translationInput, setTranslationInput] = useState("")
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [history, setHistory] = useState<{ date: string; phrases: Phrase[] }[]>([])
  const [currentDate, setCurrentDate] = useState("")
  const [showSplash, setShowSplash] = useState(true)

  useEffect(() => {
    const splashShown = sessionStorage.getItem("splashShown")
    if (splashShown) {
      setShowSplash(false)
    }
  }, [])

  const handleSplashComplete = () => {
    sessionStorage.setItem("splashShown", "true")
    setShowSplash(false)
  }

  useEffect(() => {
    const today = getNamibiaDate()
    setCurrentDate(today)

    const stored = localStorage.getItem(`phrases_${today}`)
    const historyData = localStorage.getItem("phrases_history")

    if (stored) {
      setPhrases(JSON.parse(stored))
    } else {
      setPhrases([])
    }

    if (historyData) {
      setHistory(JSON.parse(historyData))
    }

    const interval = setInterval(() => {
      const newDate = getNamibiaDate()
      if (newDate !== today) {
        // Dia mudou, resetar frases
        if (phrases.length > 0) {
          const oldHistory = JSON.parse(localStorage.getItem("phrases_history") || "[]")
          oldHistory.unshift({ date: today, phrases })
          localStorage.setItem("phrases_history", JSON.stringify(oldHistory))
          setHistory(oldHistory)
        }
        setPhrases([])
        localStorage.removeItem(`phrases_${today}`)
        setCurrentDate(newDate)
      }
    }, 60000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (currentDate) {
      localStorage.setItem(`phrases_${currentDate}`, JSON.stringify(phrases))
    }
  }, [phrases, currentDate])

  const addPhrase = () => {
    if (!englishInput.trim()) {
      alert("Por favor, preencha a frase em inglês.")
      return
    }

    if (phrases.length >= 10) {
      alert("Você já adicionou 10 frases hoje.")
      return
    }

    const newPhrase: Phrase = {
      id: Date.now().toString(),
      english: englishInput,
      pronunciation: pronunciationInput || undefined,
      translation: translationInput || undefined,
    }

    setPhrases([...phrases, newPhrase])
    setEnglishInput("")
    setPronunciationInput("")
    setTranslationInput("")
  }

  const deletePhrase = (id: string) => {
    setPhrases(phrases.filter((p) => p.id !== id))
  }

  const getEnglishVoice = () => {
    const voices = window.speechSynthesis.getVoices()
    return (
      voices.find((v) => v.lang.startsWith("en-US")) ||
      voices.find((v) => v.lang.startsWith("en-GB")) ||
      voices.find((v) => v.lang.startsWith("en")) ||
      voices[0]
    )
  }

  const speakPhrase = (text: string, rate: number) => {
    if (isSpeaking) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
      return
    }

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = "en-US"
    utterance.rate = rate
    utterance.pitch = 1.0
    utterance.volume = 1.0

    const voice = getEnglishVoice()
    if (voice) {
      utterance.voice = voice
    }

    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)

    setIsSpeaking(true)
    window.speechSynthesis.speak(utterance)
  }

  const speakAllPhrases = async (rate: number) => {
    if (isSpeaking) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
      return
    }

    setIsSpeaking(true)

    for (const phrase of phrases) {
      await new Promise<void>((resolve) => {
        window.speechSynthesis.cancel()
        const utterance = new SpeechSynthesisUtterance(phrase.english)
        utterance.lang = "en-US"
        utterance.rate = rate
        utterance.pitch = 1.0
        utterance.volume = 1.0

        const voice = getEnglishVoice()
        if (voice) {
          utterance.voice = voice
        }

        utterance.onend = () => {
          setTimeout(resolve, 300)
        }
        utterance.onerror = () => resolve()

        window.speechSynthesis.speak(utterance)
      })
    }

    setIsSpeaking(false)
  }

  const canAddMore = phrases.length < 10

  const getNamibiaDate = () => {
    const now = new Date()
    const namibiaTime = new Date(now.toLocaleString("en-US", { timeZone: "Africa/Windhoek" }))
    return namibiaTime.toISOString().split("T")[0]
  }

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />
  }

  return (
    <div className="min-h-screen bg-white py-8 px-4 animate-fade-in">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-red-600 mb-2">Frases Diárias</h1>
          <p className="text-gray-600 text-lg">Bem-vinda, Victoria! 🎓</p>
          <p className="text-gray-500 text-sm">Hora de Namíbia: {currentDate}</p>
        </div>

        {/* Add Phrase Form */}
        <Card className="mb-8 p-6 bg-red-50 border-2 border-red-600 shadow-lg">
          <h2 className="text-xl font-bold text-red-700 mb-4">Adicionar frases de hoje</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Frase em inglês *</label>
              <input
                type="text"
                value={englishInput}
                onChange={(e) => setEnglishInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && addPhrase()}
                placeholder="ex: Hello, how are you?"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Pronúncia em português</label>
              <input
                type="text"
                value={pronunciationInput}
                onChange={(e) => setPronunciationInput(e.target.value)}
                placeholder="ex: relo, como são você?"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tradução em português</label>
              <input
                type="text"
                value={translationInput}
                onChange={(e) => setTranslationInput(e.target.value)}
                placeholder="ex: Olá, como você está?"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <Button
              onClick={addPhrase}
              disabled={!canAddMore}
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Adicionar frase
            </Button>
            {!canAddMore && <p className="text-center text-red-600 font-semibold">Você já adicionou 10 frases hoje.</p>}
          </div>
        </Card>

        {/* Play All Buttons */}
        {phrases.length > 0 && (
          <div className="flex gap-4 mb-6">
            <Button
              onClick={() => speakAllPhrases(1.0)}
              className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg"
            >
              {isSpeaking ? "Parando..." : "Ouvir todas (normal)"}
            </Button>
            <Button
              onClick={() => speakAllPhrases(0.5)}
              className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-lg"
            >
              {isSpeaking ? "Parando..." : "Ouvir todas (devagar)"}
            </Button>
          </div>
        )}

        {/* Phrases List */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Frases de hoje (máximo 10)</h2>
            <Button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-lg"
            >
              <History size={18} />
              Histórico
            </Button>
          </div>

          {!showHistory ? (
            <>
              {phrases.length === 0 ? (
                <Card className="p-6 bg-white border-2 border-gray-200 shadow-lg">
                  <p className="text-center text-gray-500">Nenhuma frase adicionada hoje ainda.</p>
                </Card>
              ) : (
                <div className="space-y-4">
                  {phrases.map((phrase, index) => (
                    <Card
                      key={phrase.id}
                      className="p-5 bg-white border-2 border-red-200 shadow-lg hover:shadow-xl transition-shadow"
                    >
                      <div className="mb-3">
                        <p className="text-xl font-bold text-gray-900">
                          {index + 1}. {phrase.english}
                        </p>
                      </div>
                      {phrase.pronunciation && (
                        <p className="text-sm text-gray-600 mb-2">
                          <span className="font-semibold">Pronúncia:</span> {phrase.pronunciation}
                        </p>
                      )}
                      {phrase.translation && (
                        <p className="text-sm text-gray-600 mb-4">
                          <span className="font-semibold">Tradução:</span> {phrase.translation}
                        </p>
                      )}
                      <div className="flex gap-3">
                        <Button
                          onClick={() => speakPhrase(phrase.english, 1.0)}
                          className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg text-sm"
                        >
                          Ouvir normal
                        </Button>
                        <Button
                          onClick={() => speakPhrase(phrase.english, 0.5)}
                          className="flex-1 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg text-sm"
                        >
                          Ouvir devagar
                        </Button>
                        <Button
                          onClick={() => deletePhrase(phrase.id)}
                          className="py-2 bg-gray-400 hover:bg-gray-500 text-white rounded-lg px-3"
                        >
                          <Trash2 size={18} />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
              {phrases.length > 0 && (
                <div className="text-center mt-6 text-gray-600 font-semibold">
                  {phrases.length} de 10 frases adicionadas
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4">
              {history.length === 0 ? (
                <Card className="p-6 bg-white border-2 border-gray-200 shadow-lg">
                  <p className="text-center text-gray-500">Nenhum histórico disponível.</p>
                </Card>
              ) : (
                history.map((entry, idx) => (
                  <Card key={idx} className="p-4 bg-gray-50 border-2 border-gray-300 shadow-lg">
                    <h3 className="font-bold text-gray-800 mb-3">
                      Dia {entry.date} - {entry.phrases.length} frases
                    </h3>
                    <div className="space-y-2">
                      {entry.phrases.map((phrase, pIdx) => (
                        <p key={phrase.id} className="text-sm text-gray-700">
                          {pIdx + 1}. <span className="font-semibold">{phrase.english}</span>
                          {phrase.translation && <span className="text-gray-500"> - {phrase.translation}</span>}
                        </p>
                      ))}
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
