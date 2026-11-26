import { useCallback, useEffect, useRef, useState } from 'react'
import {
  isSpeechRecognitionSupported,
  parseVoiceCommand,
  type VoiceAction,
} from '@/services/voice/voiceCommands'

export function useVoiceCommand(onAction?: (action: VoiceAction) => void | Promise<void>) {
  const [supported, setSupported] = useState(false)
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [lastAction, setLastAction] = useState<VoiceAction | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  useEffect(() => {
    setSupported(isSpeechRecognitionSupported())
  }, [])

  const stop = useCallback(() => {
    recognitionRef.current?.stop()
    setListening(false)
  }, [])

  const start = useCallback(() => {
    if (!isSpeechRecognitionSupported()) {
      setError('Reconhecimento de voz não suportado neste navegador')
      return
    }

    setError(null)
    setTranscript('')
    setLastAction(null)

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SR()
    recognition.lang = 'pt-BR'
    recognition.interimResults = true
    recognition.continuous = false
    recognition.maxAlternatives = 1

    recognition.onstart = () => setListening(true)
    recognition.onend = () => setListening(false)
    recognition.onerror = (event) => {
      setListening(false)
      if (event.error === 'not-allowed') {
        setError('Permissão de microfone negada')
      } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
        setError(`Erro de voz: ${event.error}`)
      }
    }

    recognition.onresult = async (event) => {
      let finalText = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) finalText += result[0].transcript
        else setTranscript(result[0].transcript)
      }

      if (finalText) {
        setTranscript(finalText)
        const action = parseVoiceCommand(finalText)
        setLastAction(action)
        if (onAction && action.type !== 'unknown') {
          setProcessing(true)
          try {
            await onAction(action)
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Falha ao executar comando')
          } finally {
            setProcessing(false)
          }
        }
      }
    }

    recognitionRef.current = recognition
    recognition.start()
  }, [onAction])

  const toggle = useCallback(() => {
    if (listening) stop()
    else start()
  }, [listening, start, stop])

  return {
    supported,
    listening,
    transcript,
    lastAction,
    error,
    processing,
    start,
    stop,
    toggle,
  }
}
