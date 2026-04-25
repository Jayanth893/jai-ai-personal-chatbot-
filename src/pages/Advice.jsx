import React from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, Rocket, Zap, Shield, HelpCircle } from 'lucide-react';

const Advice = () => {
  const cards = [
    {
      title: "Optimizing Your Workflow",
      desc: "Use context-pinning to keep relevant information across different chat sessions.",
      icon: Zap,
      color: "from-amber-500 to-orange-500"
    },
    {
      title: "Security Best Practices",
      desc: "Never share API keys or sensitive passwords directly with the AI in plain text.",
      icon: Shield,
      color: "from-blue-500 to-cyan-500"
    },
    {
      title: "Prompt Engineering",
      desc: "Be specific with your constraints to get more accurate and relevant responses.",
      icon: Rocket,
      color: "from-purple-500 to-pink-500"
    }
  ];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">AI Advice & Tips</h1>
        <p className="text-slate-400">Get the most out of your interaction with JAI AI.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.15, duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
            whileHover={{ y: -8, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="p-8 rounded-3xl bg-slate-900 border border-slate-800 hover:border-blue-500/20 hover:shadow-[0_20px_40px_-15px_rgba(59,130,246,0.15)] transition-all duration-500 relative overflow-hidden group"
          >
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-6 shadow-lg`}>
              <card.icon className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">{card.title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">{card.desc}</p>
            <button className="text-sm font-bold text-blue-500 hover:text-blue-400 transition-colors">Read full guide</button>
            
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-all"></div>
          </motion.div>
        ))}
      </div>

      <div className="p-10 rounded-3xl bg-slate-900/50 border border-slate-800 flex flex-col items-center text-center max-w-4xl mx-auto">
        <div className="w-16 h-16 bg-blue-500/10 text-blue-500 rounded-full flex items-center justify-center mb-6">
          <HelpCircle className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-4">Have a specific question?</h2>
        <p className="text-slate-400 mb-8 max-w-lg">
          Our knowledge base is updated daily with community insights and expert tips on how to maximize AI efficiency.
        </p>
        <div className="flex gap-4">
          <button className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20 active:scale-95">
            Visit Help Center
          </button>
          <button className="bg-slate-800 hover:bg-slate-700 text-white px-8 py-3 rounded-xl font-bold transition-all active:scale-95">
            Ask a Mentor
          </button>
        </div>
      </div>
    </div>
  );
};

export default Advice;
