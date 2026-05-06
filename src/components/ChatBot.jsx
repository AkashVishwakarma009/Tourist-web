import { useState, useRef, useEffect } from 'react'
import { ref, get } from 'firebase/database'
import { db } from '../firebase/config'
import { getChatbotResponse, QUICK_REPLIES } from '../utils/chatbotEngine'

const BOT_AVATAR = '🤖'
const USER_AVATAR = '👤'

function Message({ msg }) {
  const isBot = msg.sender === 'bot'
  return (
    <div className={`flex gap-2 items-end ${isBot ? 'justify-start' : 'justify-end'}`}>
      {isBot && (
        <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-base flex-shrink-0">
          {BOT_AVATAR}
        </div>
      )}
      <div
        className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
          isBot
            ? 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 rounded-bl-sm shadow-sm border border-gray-100 dark:border-gray-600'
            : 'bg-blue-600 text-white rounded-br-sm'
        }`}
      >
        {msg.text}
        <div className={`text-xs mt-1 ${isBot ? 'text-gray-400' : 'text-blue-200'}`}>
          {msg.time}
        </div>
      </div>
      {!isBot && (
        <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-base flex-shrink-0">
          {USER_AVATAR}
        </div>
      )}
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex gap-2 items-end">
      <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-base flex-shrink-0">
        {BOT_AVATAR}
      </div>
      <div className="bg-white dark:bg-gray-700 border border-gray-100 dark:border-gray-600 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1 shadow-sm">
        <span className="w-2 h-2 rounded-full bg-blue-400 dot-1" />
        <span className="w-2 h-2 rounded-full bg-blue-400 dot-2" />
        <span className="w-2 h-2 rounded-full bg-blue-400 dot-3" />
      </div>
    </div>
  )
}

export default function ChatBot() {
  const [open, setOpen]       = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: "👋 Hello! I'm your Smart Travel Assistant. Ask me about destinations, best travel times, budgets, food, hotels, and more!",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ])
  const [input, setInput]     = useState('')
  const [typing, setTyping]   = useState(false)
  const [qaData, setQaData]   = useState([])
  const [unread, setUnread]   = useState(0)
  const bottomRef             = useRef(null)
  const inputRef              = useRef(null)

  // Load QA data from Firebase
  useEffect(() => {
    get(ref(db, 'chatbotQA'))
      .then((snap) => { if (snap.exists()) setQaData(Object.values(snap.val())) })
      .catch(() => {})
  }, [])

  // Scroll to bottom on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100)
      setUnread(0)
    }
  }, [open])

  const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const sendMessage = async (text) => {
    const trimmed = (text || input).trim()
    if (!trimmed) return

    const userMsg = { id: Date.now(), sender: 'user', text: trimmed, time: now() }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setTyping(true)

    // Simulate thinking delay
    await new Promise((r) => setTimeout(r, 800 + Math.random() * 600))

    const answer = getChatbotResponse(trimmed, qaData)
    const botMsg = { id: Date.now() + 1, sender: 'bot', text: answer, time: now() }

    setTyping(false)
    setMessages((prev) => [...prev, botMsg])

    if (!open) setUnread((n) => n + 1)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-xl flex items-center justify-center text-2xl transition-all duration-300 hover:scale-110 active:scale-95"
        title="Chat with Travel Assistant"
      >
        {open ? '✕' : '💬'}
        {!open && unread > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center font-bold">
            {unread}
          </span>
        )}
      </button>

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-[350px] max-w-[calc(100vw-2rem)] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden"
          style={{ height: '500px' }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-xl">
              {BOT_AVATAR}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-white text-sm">Travel Assistant</p>
              <p className="text-xs text-blue-100">Online · Instant replies</p>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/80 hover:text-white p-1 transition-colors">
              ✕
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-gray-900/50">
            {messages.map((msg) => <Message key={msg.id} msg={msg} />)}
            {typing && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>

          {/* Quick Replies */}
          <div className="px-3 py-2 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800">
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
              {QUICK_REPLIES.map((qr) => (
                <button
                  key={qr}
                  onClick={() => sendMessage(qr)}
                  className="flex-shrink-0 text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-3 py-1.5 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors border border-blue-100 dark:border-blue-800"
                >
                  {qr}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="px-3 py-3 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 flex gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask about any destination…"
              className="flex-1 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder-gray-400"
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim()}
              className="w-10 h-10 flex-shrink-0 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors"
            >
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  )
}
