import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  MessageSquare, 
  History, 
  Lightbulb, 
  UserCircle, 
  Settings,
  Bot,
  Menu,
  ChevronRight
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Chat', path: '/chat', icon: MessageSquare },
  { name: 'History', path: '/history', icon: History },
  { name: 'Advice', path: '/advice', icon: Lightbulb },
  { name: 'Profile', path: '/profile', icon: UserCircle },
  { name: 'Account', path: '/account', icon: Settings },
];

const Sidebar = ({ isOpen, setIsOpen }) => {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-screen w-72 bg-slate-950/80 border-r border-white/5 z-50
        transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] lg:translate-x-0 backdrop-blur-2xl
        ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full p-8">
          {/* Logo Section */}
          <div className="flex items-center gap-4 mb-12 px-2">
            <div className="relative group">
              <div className="absolute inset-0 bg-blue-500 blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <div className="relative p-2.5 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-xl">
                <Bot className="w-6 h-6 text-white" />
              </div>
            </div>
            <span className="text-2xl font-black tracking-tighter bg-gradient-to-br from-white via-white to-slate-500 bg-clip-text text-transparent">
              JAI AI
            </span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) => `
                  relative flex items-center justify-between px-5 py-4 rounded-2xl transition-all duration-300 group
                  ${isActive 
                    ? 'bg-blue-600/10 text-white shadow-[0_0_20px_rgba(59,130,246,0.1)] scale-100' 
                    : 'text-slate-500 hover:text-slate-200 hover:bg-white/[0.03] hover:scale-[1.02] active:scale-95'}
                `}
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-4">
                      <item.icon className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-blue-500' : ''}`} />
                      <span className="font-bold text-sm tracking-tight">{item.name}</span>
                    </div>
                    {isActive && (
                      <motion.div 
                        layoutId="nav-glow"
                        className="absolute inset-0 border border-blue-500/20 rounded-2xl -z-10 bg-blue-500/5"
                      />
                    )}
                    <ChevronRight className={`w-4 h-4 opacity-0 transition-all ${isActive ? 'opacity-40 -translate-x-1' : 'group-hover:opacity-20 translate-x-2'}`} />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* User Footer */}
          <div className="pt-8 border-t border-white/5 mt-auto">
            <div className="flex items-center gap-4 px-2 group cursor-pointer">
              <div className="relative">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/5 flex items-center justify-center overflow-hidden">
                  <UserCircle className="w-8 h-8 text-slate-600 group-hover:text-blue-500 transition-colors" />
                </div>
                <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-4 border-slate-950 rounded-full animate-pulse"></div>
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-xs font-black text-white uppercase tracking-widest truncate">Jai</p>
                <p className="text-[10px] text-slate-500 font-bold tracking-tighter truncate uppercase">Engineering Pro</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
