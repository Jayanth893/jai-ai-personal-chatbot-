import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Paperclip, Mic, MoreVertical, Sparkles, AlertCircle, Plus, Zap, Copy, Check } from 'lucide-react';
import { getAIResponse } from '../services/openaiService';
import { useChat } from '../context/ChatContext';
import { useUser } from '../context/UserContext';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const CodeBlock = ({ inline, className, children, ...props }) => {
  const match = /language-(\w+)/.exec(className || '');
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(String(children).replace(/\n$/, ''));
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  if (!inline && match) {
    return (
      <div className="relative group my-4 rounded-xl overflow-hidden bg-[#1e1e1e] border border-white/10 shadow-xl">
        <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/5">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">{match[1]}</span>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="text-[10px] font-medium">{isCopied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>
        <SyntaxHighlighter
          style={vscDarkPlus}
          language={match[1]}
          PreTag="div"
          customStyle={{ margin: 0, padding: '1rem', background: 'transparent' }}
          {...props}
        >
          {String(children).replace(/\n$/, '')}
        </SyntaxHighlighter>
      </div>
    );
  }

  return (
    <code className={`${className} bg-slate-800/50 border border-white/10 text-blue-300 px-1.5 py-0.5 rounded-md text-[13px] font-mono`} {...props}>
      {children}
    </code>
  );
};

const MarkdownImage = ({ src, alt }) => {
  const [imgSrc, setImgSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      if (src.includes('pollinations')) {
        const prompt = src.split('/p/')[1]?.split('.')[0] || "ai generation";
        setImgSrc(`https://image.pollinations.ai/prompt/${prompt}`);
      }
    }
  };

  return (
    <div className="relative group my-6">
      <div className="absolute inset-0 bg-blue-500/20 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity rounded-full"></div>
      <img 
        src={imgSrc} 
        alt={alt} 
        onError={handleError}
        className="relative rounded-2xl shadow-2xl max-w-full border border-white/10 transition-transform duration-500 group-hover:scale-[1.02]" 
      />
      {hasError && (
        <p className="text-[10px] text-slate-500 mt-2 italic text-center uppercase tracking-widest font-black">
          Retrying with backup neural node...
        </p>
      )}
    </div>
  );
};

const Chat = () => {
  const { chats, currentChatId, setCurrentChatId, createNewChat, updateChatMessages } = useChat();
  const { user } = useUser();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const currentChat = chats.find(c => c.id === currentChatId);
  const messages = currentChat ? currentChat.messages : [];

  useEffect(() => {
    if (!currentChatId) {
      if (chats.length > 0) {
        setCurrentChatId(chats[0].id);
      } else {
        createNewChat();
      }
    }
  }, [currentChatId, chats]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleMicrophoneClick = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(result => result[0])
        .map(result => result.transcript)
        .join('');
      setInput(transcript);
    };

    recognition.onerror = (event) => {
      console.error(event.error);
      setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type.startsWith('text/') || file.name.match(/\.(js|jsx|json|md|csv|py|html|css)$/i)) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target.result;
        setInput(prev => prev + `\n\n--- Content of ${file.name} ---\n${text}\n---------------------------\n`);
      };
      reader.readAsText(file);
    } else {
      setError("Only text-based files are supported currently.");
    }
    e.target.value = null;
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping || !currentChatId) return;

    const userMessage = {
      id: Date.now(),
      text: input,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newMessages = [...messages, userMessage];
    updateChatMessages(currentChatId, newMessages);
    
    setInput('');
    setIsTyping(true);
    setError(null);

    try {
      const aiText = await getAIResponse(newMessages, user);
      
      const aiMessage = {
        id: Date.now() + 1,
        text: aiText,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      updateChatMessages(currentChatId, [...newMessages, aiMessage]);
    } catch (err) {
      console.error(err);
      setError(err.message || "Connection failure.");
      
      const errorMessageText = err.message 
        ? `Error: ${err.message}` 
        : "System Alert: Neural link interrupted. Please verify your OpenAI configuration.";

      const errorMessage = {
        id: Date.now() + 2,
        text: errorMessageText,
        sender: 'ai',
        isError: true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      updateChatMessages(currentChatId, [...newMessages, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-slate-950/40 border-l border-white/5 backdrop-blur-3xl overflow-hidden relative">
      
      {/* Dynamic Header */}
      <div className="px-6 py-3 border-b border-white/5 flex items-center justify-between bg-slate-950/20">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <div className="absolute inset-0 bg-blue-500 blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
            <div className="relative w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg">
              <Bot className="w-6 h-6 text-white" />
            </div>
          </div>
          <div>
            <h3 className="text-sm font-black text-white tracking-tight uppercase">
              JAI AI
            </h3>
            <div className="flex items-center gap-2">
              <span className={`w-1.5 h-1.5 rounded-full ${isTyping ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></span>
              <span className={`text-[9px] font-black tracking-widest uppercase ${isTyping ? 'text-amber-500' : 'text-emerald-500'}`}>
                {isTyping ? 'Synthesizing...' : 'Neural Link Active'}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => createNewChat()}
            className="flex items-center gap-2 px-4 py-1.5 bg-blue-600/10 text-blue-500 hover:bg-blue-600/20 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all border border-blue-500/20"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </motion.button>
          <button className="p-2.5 hover:bg-white/5 rounded-xl text-slate-500 transition-colors">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-10 space-y-10 scrollbar-hide">
        <div className="max-w-3xl mx-auto space-y-10 w-full px-4">
          <AnimatePresence initial={false}>
            {messages.map((msg, idx) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 20, scale: 0.95, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex gap-6 max-w-[90%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  {/* Avatar */}
                  <div className={`w-10 h-10 rounded-2xl flex-shrink-0 mt-1 flex items-center justify-center border ${
                    msg.sender === 'user' 
                      ? 'bg-slate-900 border-white/5' 
                      : msg.isError ? 'bg-red-500 border-red-400/20' : 'bg-gradient-to-br from-blue-600 to-indigo-600 border-white/10'
                  } shadow-xl`}>
                    {msg.sender === 'user' ? <User className="w-5 h-5 text-slate-400" /> : <Bot className="w-5 h-5 text-white" />}
                  </div>

                  {/* Content */}
                  <div className={`space-y-2 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`px-6 py-4 rounded-[1.75rem] text-[14px] leading-relaxed shadow-2xl overflow-hidden ${
                      msg.sender === 'user' 
                        ? 'bg-blue-600 text-white rounded-tr-sm font-medium' 
                        : msg.isError
                          ? 'bg-red-500/5 text-red-400 border border-red-500/20 rounded-tl-sm backdrop-blur-xl'
                          : 'bg-slate-900/60 text-slate-200 rounded-tl-sm border border-white/5 backdrop-blur-xl'
                    }`}>
                      {msg.sender === 'user' || msg.isError ? (
                        msg.text
                      ) : (
                        <div className="prose prose-invert max-w-none prose-p:leading-relaxed prose-pre:p-0 prose-pre:bg-transparent">
                          <ReactMarkdown
                            components={{
                              code: CodeBlock,
                              p: ({children}) => <p className="mb-4 last:mb-0">{children}</p>,
                              ul: ({children}) => <ul className="list-disc pl-4 mb-4 last:mb-0 space-y-2">{children}</ul>,
                              ol: ({children}) => <ol className="list-decimal pl-4 mb-4 last:mb-0 space-y-2">{children}</ol>,
                              li: ({children}) => <li>{children}</li>,
                              h1: ({children}) => <h1 className="text-2xl font-bold mb-4 mt-6 text-white">{children}</h1>,
                              h2: ({children}) => <h2 className="text-xl font-bold mb-4 mt-6 text-white">{children}</h2>,
                              h3: ({children}) => <h3 className="text-lg font-bold mb-3 mt-5 text-white">{children}</h3>,
                              img: MarkdownImage,
                              a: ({href, children}) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 underline underline-offset-2 transition-colors font-bold">{children}</a>,
                            }}
                          >
                            {msg.text}
                          </ReactMarkdown>
                        </div>
                      )}
                    </div>
                    <div className={`flex items-center gap-2 px-2 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">
                        {msg.sender === 'user' ? user.name : 'JAI AI'}
                      </p>
                      <span className="w-1 h-1 rounded-full bg-slate-800"></span>
                      <p className="text-[9px] font-bold text-slate-700 uppercase">{msg.timestamp}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}

            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                className="flex justify-start max-w-3xl mx-auto px-4"
              >
                <div className="flex gap-6 items-center">
                  <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/20 flex items-center justify-center shadow-xl">
                    <Bot className="w-5 h-5 text-blue-500 animate-pulse" />
                  </div>
                  <div className="flex gap-4 px-6 py-4 bg-slate-900/40 rounded-[1.5rem] border border-white/5 backdrop-blur-xl shadow-2xl items-center">
                    <div className="flex gap-1.5">
                      <motion.div 
                        animate={{ scale: [1, 1.2, 1], opacity: [0.4, 1, 0.4] }}
                        transition={{ repeat: Infinity, duration: 1 }}
                        className="w-2 h-2 bg-blue-500 rounded-full"
                      />
                      <motion.div 
                        animate={{ scale: [1, 1.2, 1], opacity: [0.4, 1, 0.4] }}
                        transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                        className="w-2 h-2 bg-indigo-500 rounded-full"
                      />
                      <motion.div 
                        animate={{ scale: [1, 1.2, 1], opacity: [0.4, 1, 0.4] }}
                        transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                        className="w-2 h-2 bg-purple-500 rounded-full"
                      />
                    </div>
                    <span className="text-xs font-bold text-transparent bg-clip-text bg-gradient-to-r from-slate-400 to-slate-600 animate-pulse">
                      Processing query...
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} className="h-10" />
        </div>
      </div>

      {/* Input Console */}
      <div className="px-4 py-2 sm:px-6 sm:py-3 bg-gradient-to-t from-slate-950 to-transparent">
        {error && (
          <div className="max-w-3xl mx-auto mb-6 flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-[10px] font-black uppercase tracking-widest backdrop-blur-xl">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}
        <form onSubmit={handleSend} className="max-w-3xl mx-auto relative group">
          <div className="relative flex items-center bg-slate-900/60 border border-white/5 rounded-2xl p-1.5 transition-all duration-300 focus-within:border-blue-500/40 focus-within:shadow-[0_0_30px_rgba(59,130,246,0.15)] focus-within:bg-slate-900/80 backdrop-blur-2xl shadow-2xl">
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              className="hidden" 
              accept=".txt,.js,.jsx,.json,.md,.csv,.py,.html,.css" 
            />
            <button 
              type="button" 
              onClick={() => fileInputRef.current?.click()}
              className="p-3 text-slate-500 hover:text-blue-500 transition-colors"
            >
              <Paperclip className="w-5 h-5" />
            </button>
            
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isTyping ? "Synthesizing response..." : "Transmit data to JAI AI..."}
              disabled={isTyping || !currentChatId}
              className="flex-1 bg-transparent border-none outline-none text-white px-2 py-2 text-[14px] font-medium placeholder:text-slate-700 disabled:opacity-50 tracking-tight"
            />
            
            <div className="flex items-center gap-1 pr-1">
              <button 
                type="button" 
                onClick={handleMicrophoneClick}
                className={`p-3 transition-colors hidden sm:block ${isListening ? 'text-red-500 animate-pulse' : 'text-slate-500 hover:text-white'}`}
              >
                <Mic className="w-4 h-4" />
              </button>
              <button 
                type="submit" 
                disabled={!input.trim() || isTyping || !currentChatId}
                className={`p-3 rounded-xl transition-all duration-300 shadow-xl ${
                  input.trim() && !isTyping && currentChatId
                    ? 'bg-white text-slate-950 active:scale-90 hover:scale-105 hover:bg-slate-100 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]' 
                    : 'bg-slate-800 text-slate-600 cursor-not-allowed opacity-40'
                }`}
              >
                <Send className="w-5 h-5 fill-current" />
              </button>
            </div>
          </div>
          <div className="flex items-center justify-center gap-4 mt-2">
            <p className="text-[9px] text-slate-700 font-black uppercase tracking-[0.3em]">
              Secured Neural Link
            </p>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-900"></span>
            <p className="text-[9px] text-slate-700 font-black uppercase tracking-[0.3em]">
              VITE-STABLE
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Chat;
