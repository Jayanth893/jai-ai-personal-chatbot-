import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Shield, Camera, Save, CheckCircle2, Briefcase, GraduationCap, Code2, FolderKanban } from 'lucide-react';
import { useUser } from '../context/UserContext';

const Profile = () => {
  const { user, updateUser } = useUser();
  const [formData, setFormData] = useState(user);
  const [isSaved, setIsSaved] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setIsSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateUser(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row items-center gap-8 bg-slate-900/50 p-10 rounded-[2.5rem] border border-slate-800 shadow-xl backdrop-blur-sm">
        <div className="relative group">
          <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 p-1 shadow-lg shadow-blue-500/20">
            <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center overflow-hidden">
              <User className="w-16 h-16 text-slate-700" />
            </div>
          </div>
          <button className="absolute bottom-1 right-1 p-2 bg-blue-600 hover:bg-blue-500 rounded-xl border-4 border-slate-900 text-white transition-all shadow-lg active:scale-95">
            <Camera className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-4xl font-black text-white mb-2">{user.name}</h1>
          <p className="text-blue-400 font-bold uppercase tracking-widest text-xs">{user.role}</p>
          <div className="flex justify-center md:justify-start gap-4 mt-6">
            <div className="px-4 py-2 bg-slate-800/50 rounded-xl border border-slate-700 text-xs text-slate-400 font-medium">
              Profile Status: <span className="text-emerald-500 font-bold uppercase">Complete</span>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Form */}
      <form onSubmit={handleSave} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-800 space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-blue-500" />
              Identity & Role
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Full Name</label>
                <input 
                  type="text" 
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-3.5 text-white focus:border-blue-500 outline-none transition-all placeholder:text-slate-700"
                  placeholder="Enter your name"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Professional Role</label>
                <input 
                  type="text" 
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-3.5 text-white focus:border-blue-500 outline-none transition-all placeholder:text-slate-700"
                  placeholder="e.g. Engineering Student"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-800 space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Code2 className="w-5 h-5 text-purple-500" />
              Expertise & Portfolio
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Core Skills</label>
                <input 
                  type="text" 
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-3.5 text-white focus:border-blue-500 outline-none transition-all placeholder:text-slate-700"
                  placeholder="e.g. JavaScript, React, Node.js"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Key Projects</label>
                <input 
                  type="text" 
                  name="projects"
                  value={formData.projects}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-3.5 text-white focus:border-blue-500 outline-none transition-all placeholder:text-slate-700"
                  placeholder="e.g. AI Chatbot, Portfolio Website"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bio Section */}
        <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-800 space-y-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <User className="w-5 h-5 text-emerald-500" />
            Background & Bio
          </h2>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Personal Story</label>
            <textarea 
              name="bio"
              value={formData.bio || ''}
              onChange={handleChange}
              rows={4}
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 text-white focus:border-blue-500 outline-none transition-all placeholder:text-slate-700 resize-none"
              placeholder="Tell your story..."
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between bg-slate-900 p-6 rounded-3xl border border-slate-800">
          <div className="flex items-center gap-3">
            <AnimatePresence>
              {isSaved && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  className="flex items-center gap-2 text-emerald-500 font-bold text-sm bg-emerald-500/10 px-4 py-2 rounded-xl border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.15)]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Changes saved successfully
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <motion.button 
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-blue-600/20"
          >
            <Save className="w-5 h-5" />
            Save Profile
          </motion.button>
        </div>
      </form>
    </div>
  );
};

export default Profile;
