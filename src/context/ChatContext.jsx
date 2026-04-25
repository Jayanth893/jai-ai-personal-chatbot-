import React, { createContext, useContext, useState, useEffect } from 'react';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [chats, setChats] = useState(() => {
    const savedChats = localStorage.getItem('jai_ai_chats');
    return savedChats ? JSON.parse(savedChats) : [];
  });
  
  const [currentChatId, setCurrentChatId] = useState(null);

  useEffect(() => {
    localStorage.setItem('jai_ai_chats', JSON.stringify(chats));
  }, [chats]);

  const createNewChat = () => {
    const newChat = {
      id: Date.now().toString(),
      title: 'New Conversation',
      messages: [
        { id: 1, text: "Hi! I'm your Personal Digital Assistant. I have all the details about Jayanth's engineering journey, skills, and projects. How can I help you today?", sender: 'ai', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ],
      timestamp: new Date().toISOString()
    };
    setChats([newChat, ...chats]);
    setCurrentChatId(newChat.id);
    return newChat.id;
  };

  const updateChatMessages = (chatId, newMessages) => {
    setChats(prevChats => prevChats.map(chat => {
      if (chat.id === chatId) {
        // Update title based on first user message if it's still "New Conversation"
        let title = chat.title;
        if (title === 'New Conversation') {
          const firstUserMsg = newMessages.find(m => m.sender === 'user');
          if (firstUserMsg) {
            title = firstUserMsg.text.slice(0, 30) + (firstUserMsg.text.length > 30 ? '...' : '');
          }
        }
        return { ...chat, messages: newMessages, title, timestamp: new Date().toISOString() };
      }
      return chat;
    }));
  };

  const deleteChat = (chatId) => {
    setChats(prevChats => prevChats.filter(chat => chat.id !== chatId));
    if (currentChatId === chatId) setCurrentChatId(null);
  };

  return (
    <ChatContext.Provider value={{ 
      chats, 
      currentChatId, 
      setCurrentChatId, 
      createNewChat, 
      updateChatMessages,
      deleteChat
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
