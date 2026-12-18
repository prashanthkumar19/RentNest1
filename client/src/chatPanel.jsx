
import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'

const API = 'http://localhost:5000'

export default function ChatPanel({ token, user }) {
  const [threads, setThreads] = useState([])
  const [selectedThread, setSelectedThread] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [typingUser, setTypingUser] = useState('')
  const [connected, setConnected] = useState(false)

  const socketRef = useRef(null)
  const selectedThreadRef = useRef(null)
  const typingTimer = useRef(null)

  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  }

  const addMessage = (message) => {
    if (!message?._id) return

    setMessages(previous =>
      previous.some(item => item._id === message._id)
        ? previous
        : [...previous, message]
    )
  }

  const fetchThreads = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(`${API}/api/chat/threads`, {
        headers
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to load chats')

      setThreads(Array.isArray(data) ? data : data.threads || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const markMessagesRead = async (requestId) => {
    try {
      await fetch(`${API}/api/chat/${requestId}/read`, {
        method: 'PATCH',
        headers
      })

      setThreads(previous => previous.map(thread =>
        String(thread.request?._id) === String(requestId)
          ? { ...thread, unreadCount: 0 }
          : thread
      ))
    } catch (err) {
      console.error('Read status error:', err)
    }
  }

  useEffect(() => {
    fetchThreads()
  }, [])

  useEffect(() => {
    selectedThreadRef.current = selectedThread
      ? String(selectedThread.request?._id)
      : null
  }, [selectedThread])

  // Socket.IO connection and real-time events
  useEffect(() => {
    if (!token || !user) return

    const socket = io(API, {
      auth: { token },
      transports: ['websocket', 'polling']
    })

    socketRef.current = socket

    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))
    socket.on('connect_error', err => {
      console.error('Chat connection error:', err.message)
      setConnected(false)
    })

    socket.on('new-message', message => {
      const requestId = String(message.request)

      if (requestId === selectedThreadRef.current) {
        addMessage(message)
        markMessagesRead(requestId)
      } else {
        setThreads(previous => previous.map(thread =>
          String(thread.request?._id) === requestId
            ? { ...thread, unreadCount: (thread.unreadCount || 0) + 1, lastMessage: message }
            : thread
        ))
      }
    })

    socket.on('user-typing', data => {
      if (String(data.requestId) === selectedThreadRef.current) {
        setTypingUser(data.name || 'User')
      }
    })

    socket.on('user-stop-typing', data => {
      if (String(data.requestId) === selectedThreadRef.current) {
        setTypingUser('')
      }
    })

    socket.on('messages-read', data => {
      if (String(data.requestId) === selectedThreadRef.current) {
        setMessages(previous => previous.map(message =>
          String(message.sender?._id || message.sender) === String(user._id || user.id)
            ? { ...message, readAt: message.readAt || new Date().toISOString() }
            : message
        ))
      }
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
      setConnected(false)
    }
  }, [token, user])

  // Open conversation and join its authorized Socket.IO room
  useEffect(() => {
    if (!selectedThread) return

    const requestId = selectedThread.request?._id
    if (!requestId) return

    let active = true
    setMessages([])
    setTypingUser('')

    const loadMessages = async () => {
      try {
        const response = await fetch(`${API}/api/chat/${requestId}/messages`, {
          headers
        })

        const data = await response.json()
        if (!response.ok) throw new Error(data.message || 'Unable to load messages')

        if (active) {
          setMessages(Array.isArray(data) ? data : data.messages || [])
          markMessagesRead(requestId)
        }
      } catch (err) {
        if (active) setError(err.message)
      }
    }

    loadMessages()

    const socket = socketRef.current
    if (socket) {
      socket.emit('join-chat', String(requestId), result => {
        if (!result?.success) {
          setError(result?.message || 'Unable to join conversation')
        }
      })
    }

    return () => {
      active = false
      socketRef.current?.emit('leave-chat', String(requestId))
      clearTimeout(typingTimer.current)
    }
  }, [selectedThread])

  const sendMessage = async (event) => {
    event.preventDefault()

    const content = newMessage.trim()
    const requestId = selectedThread?.request?._id

    if (!content || !requestId || sending) return

    try {
      setSending(true)

      socketRef.current?.emit('stop-typing', { requestId })

      const response = await fetch(`${API}/api/chat/${requestId}/messages`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ content })
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Message failed')

      addMessage(data)
      setNewMessage('')

      setThreads(previous => previous.map(thread =>
        String(thread.request?._id) === String(requestId)
          ? { ...thread, lastMessage: data }
          : thread
      ))
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  const handleTyping = (value) => {
    setNewMessage(value)

    const requestId = selectedThread?.request?._id
    if (!requestId || !socketRef.current?.connected) return

    socketRef.current.emit('typing', { requestId })

    clearTimeout(typingTimer.current)
    typingTimer.current = setTimeout(() => {
      socketRef.current?.emit('stop-typing', { requestId })
    }, 1200)
  }

  const otherPerson = (request) =>
    user.role === 'tenant'
      ? request.owner?.name || 'Property Owner'
      : request.tenant?.name || 'Tenant'

  return (
    <section className="rentnest-chat">
    <button
  type="button"
  className="back-to-properties"
  onClick={() => window.location.href = '/'}
>
  ← Back to Properties
</button>
      <div className="chat-heading">
        <div>
          <h2>Messages</h2>
          <p>Chat with property owners and tenants.</p>
        </div>
        <span className={connected ? 'chat-online' : 'chat-offline'}>
          {connected ? '● Connected' : '● Connecting...'}
        </span>
      </div>

      {error && <p className="chat-error">{error}</p>}

      <div className="chat-layout">
        <aside className="chat-threads">
          <h3>Conversations</h3>

          <button type="button" onClick={fetchThreads}>
            Refresh
          </button>

          {loading && <p>Loading conversations...</p>}

          {!loading && threads.length === 0 && (
            <p>No conversations yet. Submit an enquiry or booking first.</p>
          )}

          {threads.map(thread => {
            const request = thread.request
            if (!request) return null

            const id = String(request._id)

            return (
              <button
                type="button"
                key={id}
                className={`chat-thread ${String(selectedThread?.request?._id) === id ? 'active' : ''}`}
                onClick={() => setSelectedThread(thread)}
              >
                <strong>{otherPerson(request)}</strong>
                <span>{request.property?.title || 'Property'}</span>
                <small>{thread.lastMessage?.content || 'Start a conversation'}</small>
                {thread.unreadCount > 0 && (
                  <b className="chat-unread">{thread.unreadCount}</b>
                )}
              </button>
            )
          })}
        </aside>

        <div className="chat-conversation">
          {!selectedThread ? (
            <div className="chat-empty">
              <h3>Select a conversation</h3>
              <p>Choose a conversation to view messages.</p>
            </div>
          ) : (
            <>
              <div className="chat-conversation-heading">
                <h3>{otherPerson(selectedThread.request)}</h3>
                <p>{selectedThread.request.property?.title || 'Property conversation'}</p>
              </div>

              <div className="chat-messages">
                {messages.length === 0 && (
                  <p className="chat-empty">No messages yet. Say hello!</p>
                )}

                {messages.map(message => {
                  const senderId = message.sender?._id || message.sender
                  const mine = String(senderId) === String(user._id || user.id)

                  return (
                    <div
                      key={message._id}
                      className={`chat-message ${mine ? 'mine' : 'theirs'}`}
                    >
                      <p>{message.content}</p>
                      <small>
                        {message.createdAt
                          ? new Date(message.createdAt).toLocaleString()
                          : ''}
                        {mine && (
                          <span>{message.readAt ? ' · Read' : ' · Sent'}</span>
                        )}
                      </small>
                    </div>
                  )
                })}
                {typingUser && (
                  <p className="chat-typing">{typingUser} is typing...</p>
                )}
              </div>

              <form className="chat-compose" onSubmit={sendMessage}>
                <input
                  value={newMessage}
                  onChange={event => handleTyping(event.target.value)}
                  placeholder="Type your message..."
                  maxLength={2000}
                />
                <button type="submit" disabled={sending || !newMessage.trim()}>
                  {sending ? 'Sending...' : 'Send'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
