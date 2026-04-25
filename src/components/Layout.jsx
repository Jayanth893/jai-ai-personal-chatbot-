import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Search, Bell, Sparkles } from 'lucide-react';

const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen text-slate-200">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      
      {/* Main Content Area */}
      <div className="lg:ml-72 flex flex-col min-h-screen transition-all duration-500">
        
        {/* Header - Transparent & Minimal */}
        {location.pathname !== '/chat' && (
          <header className="h-20 sticky top-0 z-30 px-8">
            <div className="h-full flex items-center justify-between">
              {/* Left Section */}
              <div className="flex items-center gap-6">
                <button 
                  onClick={() => setIsSidebarOpen(true)}
                  className="p-3 bg-slate-900/50 border border-white/5 rounded-2xl hover:bg-slate-800/80 transition-all lg:hidden"
                >
                  <Menu className="w-5 h-5" />
                </button>
                
                <div className="hidden md:flex items-center gap-4 bg-slate-950/40 border border-white/5 px-5 py-2.5 rounded-[1.25rem] focus-within:border-blue-500/30 focus-within:bg-slate-950/60 transition-all group">
                  <Search className="w-4 h-4 text-slate-600 group-focus-within:text-blue-500" />
                  <input 
                    type="text" 
                    placeholder="Ask JAI AI anything..." 
                    className="bg-transparent border-none outline-none text-xs font-medium w-64 placeholder:text-slate-700"
                  />
                </div>
              </div>

              {/* Right Section */}
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-blue-600/10 border border-blue-500/20 rounded-xl">
                  <Sparkles className="w-4 h-4 text-blue-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">Pro AI Active</span>
                </div>
                
                <div className="relative">
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsNotifOpen(!isNotifOpen)}
                    className="p-3 bg-slate-950/40 border border-white/5 rounded-2xl text-slate-500 hover:text-white hover:bg-slate-900 transition-all relative"
                  >
                    <Bell className="w-4 h-4" />
                    <span className="absolute top-3 right-3 w-2 h-2 bg-blue-600 rounded-full border-2 border-slate-950"></span>
                  </motion.button>
                  
                  <AnimatePresence>
                    {isNotifOpen && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 25 }}
                        className="absolute right-0 mt-4 w-72 bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)] overflow-hidden z-50"
                      >
                        <div className="p-4 border-b border-white/5 flex items-center justify-between">
                          <span className="text-sm font-bold text-white">Notifications</span>
                          <span className="text-[10px] uppercase font-black tracking-widest text-blue-500 bg-blue-500/10 px-2 py-1 rounded-lg">1 New</span>
                        </div>
                        <div className="p-4 hover:bg-white/5 transition-colors cursor-pointer border-b border-white/5">
                          <p className="text-xs font-bold text-white mb-1">System Update</p>
                          <p className="text-[11px] text-slate-400">JAI AI has been successfully upgraded to the latest version.</p>
                          <p className="text-[9px] font-bold text-slate-600 mt-2 uppercase">Just now</p>
                        </div>
                        <div className="p-4 text-center hover:bg-white/5 transition-colors cursor-pointer">
                          <span className="text-[11px] font-bold text-blue-400">Mark all as read</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </header>
        )}

        {/* Page Content with Transition */}
        <main className={`flex-1 w-full ${location.pathname === '/chat' ? 'p-0 h-screen' : 'p-8 lg:p-12 max-w-[1400px] mx-auto'}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default Layout;
