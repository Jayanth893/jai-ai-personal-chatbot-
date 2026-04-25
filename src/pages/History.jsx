import React from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, MessageSquare, Trash2, ExternalLink, Clock, Plus } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { useNavigate } from 'react-router-dom';

const History = () => {
  const { chats, setCurrentChatId, deleteChat, createNewChat } = useChat();
  const navigate = useNavigate();

  const handleOpenChat = (id) => {
    setCurrentChatId(id);
    navigate('/chat');
  };

  const handleNewChat = () => {
    createNewChat();
    navigate('/chat');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Chat History</h1>
          <p className="text-slate-400">Review and manage your past AI interactions ({chats.length}).</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleNewChat}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-600/20 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search history..." 
              className="bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm focus:border-blue-500 outline-none w-64"
            />
          </div>
        </div>
      </div>

      {chats.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center text-slate-700">
            <Clock className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">No history yet</h3>
            <p className="text-slate-500 max-w-xs">Start a new conversation to see your history here.</p>
          </div>
          <button 
            onClick={handleNewChat}
            className="text-blue-500 font-bold hover:text-blue-400 transition-colors"
          >
            Start your first chat
          </button>
        </div>
      ) : (
        <div className="bg-slate-900/50 rounded-3xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/50">
                  <th className="px-6 py-4 text-sm font-semibold text-slate-300">Topic</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-300">Date</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-300">Messages</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-300 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {chats.map((item, index) => (
                  <motion.tr 
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-white/[0.02] transition-colors group cursor-pointer"
                    onClick={() => handleOpenChat(item.id)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3 text-white font-medium group-hover:text-blue-400 transition-colors">
                        <MessageSquare className="w-4 h-4 text-blue-500" />
                        {item.title}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">{item.messages.length}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3" onClick={(e) => e.stopPropagation()}>
                        <button 
                          onClick={() => handleOpenChat(item.id)}
                          className="p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-all"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => deleteChat(item.id)}
                          className="p-2 text-slate-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default History;
