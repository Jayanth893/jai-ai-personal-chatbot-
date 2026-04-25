import React from 'react';
import { motion } from 'framer-motion';
import { 
  MessageSquare, 
  Code2, 
  Rocket,
  ArrowRight,
  Plus,
  Sparkles,
  Zap,
  Globe
} from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { useUser } from '../context/UserContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { chats, createNewChat } = useChat();
  const { user } = useUser();
  const navigate = useNavigate();

  const handleStartChat = () => {
    createNewChat();
    navigate('/chat');
  };

  const statCards = [
    { 
      label: 'Engagement', 
      value: `${chats.length} Sessions`, 
      sub: 'Total interactions',
      icon: MessageSquare, 
      color: 'text-blue-400', 
      bg: 'bg-blue-400/10' 
    },
    { 
      label: 'Portfolio', 
      value: 'Tech Stack', 
      sub: user.projects.split(',')[0],
      icon: Rocket, 
      color: 'text-indigo-400', 
      bg: 'bg-indigo-400/10' 
    },
    { 
      label: 'Expertise', 
      value: 'Development', 
      sub: user.skills.split(',')[0],
      icon: Code2, 
      color: 'text-emerald-400', 
      bg: 'bg-emerald-400/10' 
    },
  ];

  return (
    <div className="space-y-12 max-w-7xl mx-auto">
      {/* Premium Hero Section */}
      <div className="relative group rounded-[3rem] overflow-hidden bg-slate-900/30 border border-white/5 p-12 lg:p-16">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-widest mb-8">
            <Zap className="w-3 h-3 fill-current" />
            Active Ecosystem
          </div>
          
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-5xl lg:text-7xl font-black text-white mb-6 tracking-tighter leading-[1.1]"
          >
            Welcome back,<br/>
            <span className="bg-gradient-to-br from-blue-500 via-indigo-400 to-purple-500 bg-clip-text text-transparent">
              {user.name}
            </span>
          </motion.h1>
          
          <p className="text-slate-400 max-w-2xl text-lg lg:text-xl leading-relaxed mb-10 font-medium">
            Your personal digital assistant has synchronized your profile. Ready to assist with your engineering projects and skill development.
          </p>
          
          <div className="flex flex-wrap gap-4">
            <motion.button 
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleStartChat}
              className="flex items-center gap-4 bg-white text-slate-950 px-10 py-5 rounded-[1.5rem] font-black text-sm uppercase tracking-widest transition-all shadow-2xl shadow-white/5 active:scale-95 group"
            >
              <Plus className="w-5 h-5" />
              New Session
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/history')}
              className="flex items-center gap-4 bg-slate-950/80 backdrop-blur-xl text-white border border-white/10 px-10 py-5 rounded-[1.5rem] font-black text-sm uppercase tracking-widest transition-all hover:bg-slate-900 active:scale-95"
            >
              History
              <ArrowRight className="w-5 h-5 opacity-40 group-hover:opacity-100 transition-opacity" />
            </motion.button>
          </div>
        </div>
        
        {/* Abstract Background Visuals */}
        <div className="absolute top-0 right-0 w-1/2 h-full overflow-hidden pointer-events-none opacity-20">
          <div className="absolute top-1/4 right-0 w-96 h-96 bg-blue-500 rounded-full blur-[150px]"></div>
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-indigo-500 rounded-full blur-[120px]"></div>
        </div>
      </div>

      {/* Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {statCards.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
            whileHover={{ y: -10, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="group relative p-10 rounded-[2.5rem] bg-slate-950/40 border border-white/5 hover:border-blue-500/30 hover:shadow-[0_20px_40px_-15px_rgba(59,130,246,0.15)] transition-all duration-500"
          >
            <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-8 shadow-xl`}>
              <stat.icon className="w-6 h-6 transition-transform group-hover:scale-110" />
            </div>
            <div className="space-y-1">
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">{stat.label}</p>
              <h3 className="text-2xl font-black text-white tracking-tight">{stat.value}</h3>
              <p className="text-xs text-slate-600 font-bold uppercase tracking-tight">{stat.sub}</p>
            </div>
            <div className="absolute top-4 right-8 text-[8px] font-black text-slate-800 uppercase tracking-widest">Live Sync</div>
          </motion.div>
        ))}
      </div>

      {/* Footer Info */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 px-4 py-8 border-t border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
            <Globe className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Global AI Network Connected</p>
        </div>
        <div className="flex items-center gap-8">
          <div className="text-center">
            <p className="text-[10px] font-bold text-slate-600 uppercase">Version</p>
            <p className="text-xs font-black text-white tracking-tighter">v4.2.0-STABLE</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] font-bold text-slate-600 uppercase">Uptime</p>
            <p className="text-xs font-black text-white tracking-tighter">99.9%</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
