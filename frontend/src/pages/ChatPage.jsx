// src/pages/ChatPage.jsx
import React, { useState, useEffect, useRef } from "react";
import {
  Bot,
  Send,
  Plus,
  Trash2,
  MessageSquare,
  ImageIcon,
  FileText,
  Paperclip,
  X,
  Mic,
  Volume2,
  VolumeX,
  CheckCircle2,
  AlertCircle,
  Activity
} from "lucide-react";
import { mapEventsToMessages } from "../utils/eventMapper";
import { isExcelLike, fileToInlineData } from "../utils/fileHelpers";
import { motion, AnimatePresence } from "framer-motion";

// --- API Service Calls (Mocked or imported from your apiClient) ---
import {
  listSessions,
  createSession,
  getSession,
  deleteSession,
  sendMessageStream,
  uploadFile,
  BASE_URL
} from "../api/chatApi";
import { speakText } from "../api/ttsApi";


// --- Components ---

function ChatMessageText({ text }) {
  if (!text) return null;

  const [openSection, setOpenSection] = useState(null);

  // Detect URLs like: /service_images/xxxxx.png
  const imageRegex = /\/service_images\/\S+\.(png|jpg|jpeg|gif|webp)/gi;
  const matches = text.match(imageRegex) || [];

  // Remove URLs from plain text so they don’t show as raw strings
  let cleanedText = text.replace(imageRegex, "").trim();

  // Parse reasoning tags
  const reasoningRegex = /\[(PLAN|DATA FETCH|CALCULATIONS|VALIDATION|DECISION|CONFIDENCE)\]([\s\S]*?)\[\/\1\]/gi;
  const reasoningBlocks = [];
  let match;
  while ((match = reasoningRegex.exec(cleanedText)) !== null) {
    reasoningBlocks.push({
      type: match[1],
      content: match[2].trim()
    });
  }

  // Remove reasoning blocks from main text
  cleanedText = cleanedText.replace(reasoningRegex, "").trim();

  const toAbsoluteUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http://") || path.startsWith("https://")) {
      return path;
    }
    return `${BASE_URL}${path}`;
  };

  const getIconForType = (type) => {
    if (type === 'DECISION' || type === 'CONFIDENCE') return <CheckCircle2 size={14} color="var(--success)" />;
    if (type === 'VALIDATION' && reasoningBlocks.some(b => b.content.includes("Failed"))) return <AlertCircle size={14} color="var(--error)" />;
    return <Activity size={14} color="var(--accent)" />;
  };

  return (
    <div className="chat-content">
      {cleanedText && <p style={{ lineHeight: 1.6, marginBottom: reasoningBlocks.length ? '12px' : 0 }}>{cleanedText}</p>}

      {reasoningBlocks.length > 0 && (
        <div className="reasoning-traces" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {reasoningBlocks.map((block, idx) => {
            const isOpen = openSection === idx;
            return (
              <div key={idx} style={{
                background: 'rgba(11, 30, 45, 0.4)',
                borderRadius: '8px',
                border: '1px solid var(--glass-border)',
                overflow: 'hidden'
              }}>
                <div
                  onClick={() => setOpenSection(isOpen ? null : idx)}
                  style={{
                    padding: '8px 12px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    color: 'var(--accent)',
                    userSelect: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: isOpen ? 'rgba(0, 194, 209, 0.1)' : 'transparent',
                    transition: 'background 0.2s'
                  }}
                >
                  {getIconForType(block.type)}
                  {block.type}
                </div>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <pre style={{
                        margin: 0,
                        whiteSpace: 'pre-wrap',
                        fontFamily: 'monospace',
                        color: 'var(--text-on-dark)',
                        background: 'rgba(0,0,0,0.2)',
                        padding: '12px',
                        fontSize: '0.8rem',
                        borderTop: '1px solid rgba(0, 194, 209, 0.1)'
                      }}>
                        {block.content}
                      </pre>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      )}

      {matches.length > 0 && (
        <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
          {matches.map((src, idx) => (
            <img
              key={idx}
              src={toAbsoluteUrl(src)}
              alt={`Service Image ${idx + 1}`}
              style={{ maxWidth: '200px', borderRadius: '8px', border: '1px solid var(--accent)' }}
            />
          ))}
        </div>
      )}
    </div>
  );
}


export default function ChatPage() {
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [currentFile, setCurrentFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);

  const [recognition, setRecognition] = useState(null);
  const [isListening, setIsListening] = useState(false);

  // TTS State
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("en");

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load sessions + first session
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const sess = await listSessions();
        if (cancelled) return;

        setSessions(sess || []);

        if (sess && sess.length > 0) {
          const firstId = sess[0].id;
          setActiveSessionId(firstId);
          const full = await getSession(firstId);
          if (!cancelled) {
            setMessages(mapEventsToMessages(full.events));
          }
        } else {
          handleNewSession();
        }
      } catch (err) {
        console.error("Failed to load sessions:", err);
        if (!cancelled) setErrorMsg("Failed to load chat sessions.");
      }
    }

    init();

    return () => {
      cancelled = true;
    };
  }, []);

  // Init voice recognition
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      (!("webkitSpeechRecognition" in window) &&
        !("SpeechRecognition" in window))
    ) {
      return;
    }

    const SR =
      window.SpeechRecognition || window.webkitSpeechRecognition || null;
    if (!SR) return;

    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = "en-US";

    rec.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) =>
        prev ? `${prev.trim()} ${transcript}` : transcript
      );
      setIsListening(false);
    };

    rec.onerror = () => {
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
    };

    setRecognition(rec);
  }, []);

  async function handleSelectSession(id) {
    if (id === activeSessionId) return;
    setActiveSessionId(id);
    setMessages([]);
    setErrorMsg("");

    try {
      const full = await getSession(id);
      setMessages(mapEventsToMessages(full.events));
    } catch (err) {
      console.error("Failed to load session:", err);
      setErrorMsg("Failed to load this session.");
    }
  }

  async function handleNewSession() {
    setErrorMsg("");
    try {
      const session = await createSession();
      setSessions((prev) => [session, ...prev]);
      setActiveSessionId(session.id);
      setMessages([]);
    } catch (err) {
      console.error("Failed to create session:", err);
      setErrorMsg("Failed to create a new session.");
    }
  }

  async function handleDeleteSession(id, e) {
    e.stopPropagation();
    setErrorMsg("");
    try {
      await deleteSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));

      if (id === activeSessionId) {
        const remaining = sessions.filter((s) => s.id !== id);
        if (remaining.length > 0) {
          const newId = remaining[0].id;
          setActiveSessionId(newId);
          const full = await getSession(newId);
          setMessages(mapEventsToMessages(full.events));
        } else {
          setActiveSessionId(null);
          setMessages([]);
          handleNewSession(); // Auto create new if empty
        }
      }
    } catch (err) {
      console.error("Failed to delete session:", err);
      setErrorMsg("Failed to delete session.");
    }
  }

  function handleVoiceClick() {
    if (!recognition) return;
    setIsListening(true);
    recognition.start();
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setCurrentFile(file);

    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setFilePreview({
          type: "image",
          src: ev.target?.result,
          name: file.name,
        });
      };
      reader.readAsDataURL(file);
    } else {
      setFilePreview({
        type: "file",
        name: file.name,
      });
    }

    // Excel / CSV → auto process via backend
    if (isExcelLike(file)) {
      processAndSendFile(file);
    }
  }

  function clearFile() {
    setCurrentFile(null);
    setFilePreview(null);
  }

  async function processAndSendFile(file) {
    try {
      setLoading(true);
      setErrorMsg("");
      const result = await uploadFile(file);

      if (!result) {
        throw new Error("Empty response from file processor");
      }

      const message = `I've uploaded a file: ${result.filename}\n\n${result.content}\n\nPlease analyze this service data and help me add it to the system.`;

      await sendUserMessage(message, null);
      clearFile();
    } catch (err) {
      console.error("File processing error:", err);
      setErrorMsg("Failed to process file.");
    } finally {
      setLoading(false);
    }
  }

  async function sendUserMessage(text, fileForInline) {
    if (!activeSessionId) {
      setErrorMsg("No active session.");
      return;
    }
    if (!text && !fileForInline) return;

    const userMessage = {
      role: "user",
      text: text || (fileForInline ? `Sent file: ${fileForInline.name}` : ""),
      attachments: fileForInline
        ? [
          {
            displayName: fileForInline.name,
            mimeType: fileForInline.type,
          },
        ]
        : [],
    };

    setMessages((prev) => [...prev, userMessage]);

    setLoading(true);
    setErrorMsg("");

    try {
      let inlineData = null;
      if (fileForInline && !isExcelLike(fileForInline)) {
        inlineData = await fileToInlineData(fileForInline);
      }

      const contents = await sendMessageStream({
        sessionId: activeSessionId,
        text,
        inlineData,
      });

      const replyText = contents
        .flatMap((c) => c.parts || [])
        .map((p) => p.text || "")
        .join(" ")
        .trim();

      const replyAttachments = contents
        .flatMap((c) => c.parts || [])
        .filter((p) => p.inlineData)
        .map((p) => p.inlineData);

      if (replyText || replyAttachments.length > 0) {
        setMessages((prev) => [
          ...prev,
          {
            role: "model",
            text: replyText || "[No text response]",
            attachments: replyAttachments,
          },
        ]);

        // Auto-play TTS if voice is enabled
        if (voiceEnabled && replyText) {
          playTextToSpeech(replyText);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "model",
            text: "No response content from agent.",
            attachments: [],
          },
        ]);
      }
    } catch (err) {
      console.error("Failed to send message:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: "Error talking to agent. Check backend logs.",
          attachments: [],
        },
      ]);
      setErrorMsg("Chat request failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text && !currentFile) return;

    // If file is excel-like, it's already processed via processAndSendFile
    const nonExcelFile =
      currentFile && isExcelLike(currentFile) ? null : currentFile;

    setInput("");

    await sendUserMessage(text, nonExcelFile);

    if (nonExcelFile) {
      clearFile();
    }
  }

  async function playTextToSpeech(text) {
    try {
      const result = await speakText(text, selectedLanguage);
      if (result.success && result.audio_url) {
        const audio = new Audio(`${BASE_URL}${result.audio_url}`);
        audio.play().catch(err => console.error("Audio playback error:", err));
      }
    } catch (error) {
      console.error("TTS playback error:", error);
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', background: 'transparent', fontFamily: "'Inter', sans-serif" }}>
      {/* Sidebar removed to avoid duplication */}

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>

        {/* Top Header */}
        <header className="glass-panel" style={{
          height: '72px',
          padding: '0 2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--glass-border)',
          zIndex: 10
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <motion.div
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.5 }}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: 'var(--accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
              <Bot size={24} color="var(--bg-dark)" />
            </motion.div>
            <h1 style={{ fontSize: '1.4rem', color: 'var(--text-on-dark)', fontWeight: 700, margin: '0 0 2px 0', fontFamily: "'Poppins', sans-serif" }}>Intelligence Node</h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Language Selector */}
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              style={{
                padding: '6px 12px',
                background: 'rgba(0,0,0,0.2)',
                border: '1px solid var(--glass-border)',
                borderRadius: '8px',
                color: 'var(--text-on-dark)',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              <option value="en">English</option>
              <option value="hi">हिंदी</option>
              <option value="kn">ಕನ್ನಡ</option>
            </select>

            {/* Voice Toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              style={{
                padding: '6px 14px',
                background: voiceEnabled ? 'var(--accent)' : 'rgba(0,0,0,0.2)',
                color: voiceEnabled ? 'var(--bg-dark)' : 'var(--text-on-dark)',
                borderRadius: '20px',
                fontSize: '0.8rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                border: '1px solid var(--glass-border)',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {voiceEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
              {voiceEnabled ? 'Voice On' : 'Voice Off'}
            </motion.button>

            {/* Voice Input Indicator */}
            <div style={{
              padding: '6px 14px',
              background: 'rgba(0,0,0,0.2)',
              border: '1px solid var(--glass-border)',
              borderRadius: '20px',
              color: 'var(--accent)',
              fontSize: '0.8rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <Mic size={14} /> Ready
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleNewSession}
              className="glow-edge"
              style={{
                background: 'var(--bg-dark)',
                color: 'var(--accent)',
                border: '1px solid var(--accent)',
                padding: '8px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                borderRadius: '10px',
                fontSize: '0.9rem',
                cursor: 'pointer'
              }}
            >
              <Plus size={16} /> New Trace
            </motion.button>
          </div>
        </header>

        {/* Chat Area - Card Container */}
        <div style={{ flex: 1, padding: '2rem', display: 'flex', flexDirection: 'row', gap: '2rem', overflow: 'hidden' }}>

          <div className="glass-panel" style={{
            flex: 2,
            borderRadius: '16px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            height: '100%'
          }}>
            {/* Messages Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '2rem' }}>

              {/* Welcome / Empty State */}
              {messages.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    display: 'flex',
                    gap: '16px',
                    maxWidth: '600px',
                    margin: '0',
                    padding: '24px',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '16px',
                    background: 'rgba(0,0,0,0.2)'
                  }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'var(--bg-dark)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent)'
                  }}>
                    <Bot size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1rem', color: 'var(--accent)', marginBottom: '8px' }}>Orchestration Core</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-on-dark)', lineHeight: 1.5, opacity: 0.8 }}>
                      System initialized. Ready to execute multi-step planning, economic optimization, and batch analysis.
                      Try asking: "Should I store or auction batch 1?"
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Messages Loop */}
              {messages.map((m, idx) => (
                <div key={idx} style={{
                  display: 'flex',
                  gap: '16px',
                  marginBottom: '24px',
                  justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start'
                }}>
                  {m.role !== 'user' && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: 'var(--accent)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--bg-dark)',
                        flexShrink: 0
                      }}>
                      <Bot size={18} />
                    </motion.div>
                  )}

                  <div style={{
                    background: m.role === 'user' ? 'rgba(0, 194, 209, 0.15)' : 'transparent',
                    padding: m.role === 'user' ? '16px 20px' : '0 10px',
                    borderRadius: m.role === 'user' ? '20px 20px 0 20px' : '0',
                    maxWidth: '70%',
                    color: m.role === 'user' ? 'var(--text-on-dark)' : 'var(--text-on-dark)'
                  }}>
                    {/* Attachments */}
                    {m.attachments && m.attachments.length > 0 && (
                      <div style={{ marginBottom: '8px' }}>
                        {m.attachments.map((att, i) => (
                          <div key={i} style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            background: 'rgba(0,0,0,0.2)',
                            padding: '4px 8px',
                            borderRadius: '6px',
                            fontSize: '0.8rem',
                            border: '1px solid var(--glass-border)',
                            color: 'var(--accent)'
                          }}>
                            <Paperclip size={12} /> {att.displayName || "Attachment"}
                          </div>
                        ))}
                      </div>
                    )}
                    <ChatMessageText text={m.text} />
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />

              {/* Agent "Thinking" state */}
              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--accent)', padding: '10px' }}
                >
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }} style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} />
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} />
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} />
                </motion.div>
              )}
            </div>

            {/* Input Area */}
            <div style={{ padding: '24px', borderTop: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.1)' }}>
              {filePreview && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  marginBottom: '12px',
                  padding: '8px 12px',
                  background: 'rgba(0,0,0,0.3)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '8px',
                  width: 'fit-content',
                  color: 'var(--text-on-dark)'
                }}>
                  {filePreview.type === 'image' ? (
                    <ImageIcon size={16} color="var(--accent)" />
                  ) : (
                    <FileText size={16} color="var(--accent)" />
                  )}
                  <span style={{ fontSize: '0.85rem' }}>{filePreview.name}</span>
                  <button onClick={clearFile} style={{ border: 'none', background: 'transparent', cursor: 'pointer', marginLeft: '8px' }}>
                    <X size={14} color="var(--error)" />
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                background: 'rgba(11, 30, 45, 0.6)',
                border: '1px solid var(--glass-border)',
                borderRadius: '12px',
                padding: '12px 16px',
                boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1)'
              }}>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={handleVoiceClick}
                  style={{
                    border: 'none',
                    background: isListening ? 'rgba(255, 107, 107, 0.2)' : 'rgba(0, 194, 209, 0.1)',
                    color: isListening ? 'var(--error)' : 'var(--accent)',
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <Mic size={18} />
                </motion.button>

                <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                  <input type="file" hidden onChange={handleFileChange} />
                  <motion.div whileHover={{ scale: 1.1 }} style={{ color: 'var(--muted)' }}><Paperclip size={20} /></motion.div>
                </label>

                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about inventory, sales, or execution planning..."
                  style={{
                    flex: 1,
                    border: 'none',
                    background: 'transparent',
                    fontSize: '1rem',
                    color: 'var(--text-on-dark)',
                    outline: 'none',
                    padding: '0 8px'
                  }}
                />

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="submit"
                  disabled={loading}
                  className="glow-edge"
                  style={{
                    border: 'none',
                    background: loading ? 'rgba(255,255,255,0.1)' : 'var(--accent)',
                    color: 'var(--bg-dark)',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontWeight: 600
                  }}
                >
                  <Send size={16} /> Send
                </motion.button>
              </form>
            </div>
          </div>

          {/* Right Sidebar: Execution Timeline */}
          <div className="glass-panel" style={{
            flex: 1,
            maxWidth: '350px',
            borderRadius: '16px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            height: '100%',
            padding: '1.5rem'
          }}>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--accent)', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={18} />
              Execution Timeline
            </h3>
            <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', paddingRight: '12px' }}>
              {messages.flatMap((m, msgIdx) => {
                if (m.role === 'user') return [];
                const reasoningRegex = /\[(PLAN|DATA FETCH|CALCULATIONS|VALIDATION|DECISION|CONFIDENCE)\]([\s\S]*?)\[\/\1\]/gi;
                const matches = [...m.text.matchAll(reasoningRegex)];
                return matches.map((match, blockIdx) => {
                  const type = match[1];
                  const content = match[2];
                  const isError = type === 'VALIDATION' && content.includes("Failed");
                  const isComplete = type === 'DECISION' || type === 'CONFIDENCE';

                  return (
                    <motion.div
                      key={`timeline-${msgIdx}-${blockIdx}`}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: blockIdx * 0.1 }}
                      style={{
                        display: 'flex',
                        gap: '12px',
                        position: 'relative'
                      }}
                    >
                      {/* Line connector */}
                      <div style={{
                        position: 'absolute',
                        left: '11px',
                        top: '24px',
                        bottom: '-16px',
                        width: '2px',
                        background: 'var(--glass-border)',
                        zIndex: 1
                      }} />

                      <div style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: isError ? 'var(--error)' : (isComplete ? 'var(--success)' : 'var(--bg-dark)'),
                        border: `2px solid ${isError ? 'var(--error)' : (isComplete ? 'var(--success)' : 'var(--accent)')}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 2,
                        flexShrink: 0,
                        color: isError || isComplete ? 'var(--bg-dark)' : 'var(--accent)'
                      }}>
                        {isComplete ? <CheckCircle2 size={12} /> : (isError ? <AlertCircle size={12} /> : <Activity size={12} />)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent)', marginBottom: '4px' }}>
                          {type}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.4, wordBreak: 'break-word', whiteSpace: 'pre-wrap', maxHeight: '100px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {content.slice(0, 100)}{content.length > 100 ? '...' : ''}
                        </div>
                      </div>
                    </motion.div>
                  );
                });
              })}
              {messages.length > 0 && messages.some(m => /\[PLAN\]/gi.test(m.text)) && !loading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: '12px 0', fontSize: '0.8rem', color: 'var(--muted)' }}>
                  <CheckCircle2 size={16} style={{ margin: '0 auto 4px' }} />
                  Execution Confirmed
                </motion.div>
              )}
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
