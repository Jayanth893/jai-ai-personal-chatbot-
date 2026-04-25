import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Moon, 
  Sun, 
  Trash2, 
  LogOut, 
  ShieldCheck, 
  Bell, 
  ChevronRight,
  AlertCircle,
  Camera,
  Upload,
  X,
  Check,
  RefreshCw,
  Smartphone,
  VideoOff
} from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { useUser } from '../context/UserContext';

const Account = () => {
  const { setChats } = useChat();
  const { user, updateUser, logout } = useUser();
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const nativeCameraRef = useRef(null);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateUser({ avatar: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    setShowCamera(true);
    setCapturedImage(null);
    setCameraError(null);
    setIsCameraLoading(true);
  };

  useEffect(() => {
    if (showCamera && !capturedImage) {
      const enableStream = async () => {
        try {
          // Check for secure context
          if (!window.isSecureContext) {
            throw new Error("UNSECURE_CONTEXT");
          }

          const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" } 
          });
          
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            // Play ensures the video starts if it doesn't autoPlay
            await videoRef.current.play();
            setIsCameraLoading(false);
          }
        } catch (err) {
          console.error("Camera access error:", err);
          let msg = "Could not access camera.";
          if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
            msg = "Permission Denied. Please click the camera icon in your browser's address bar and allow access.";
          } else if (err.message === "UNSECURE_CONTEXT") {
            msg = "Camera requires a secure connection (HTTPS or localhost).";
          }
          setCameraError(msg);
          setIsCameraLoading(false);
        }
      };
      enableStream();
    }
    
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [showCamera, capturedImage]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(videoRef.current, 0, 0);
    const dataUrl = canvas.toDataURL('image/png');
    setCapturedImage(dataUrl);
  };

  const saveCapturedPhoto = () => {
    updateUser({ avatar: capturedImage });
    stopCamera();
  };

  const settingsSections = [
    {
      title: "Identity & Vision",
      items: [
        {
          label: "Live Neural Capture",
          desc: "Initialize real-time camera interface",
          icon: Camera,
          action: (
            <button 
              onClick={startCamera}
              className="px-5 py-2.5 bg-blue-600 text-white font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20"
            >
              Start Camera
            </button>
          )
        },
        {
          label: "Direct File Link",
          desc: "Upload identity markers from local storage",
          icon: Upload,
          action: (
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-5 py-2.5 bg-slate-800 text-white font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-slate-700 transition-all border border-white/5"
            >
              Upload File
            </button>
          )
        }
      ]
    },
    {
      title: "Device Fallbacks",
      items: [
        {
          label: "Mobile Camera Sync",
          desc: "Use native device camera application",
          icon: Smartphone,
          action: (
            <button 
              onClick={() => nativeCameraRef.current?.click()}
              className="px-5 py-2.5 bg-emerald-600/10 text-emerald-500 font-black text-[10px] uppercase tracking-widest rounded-xl border border-emerald-500/20 hover:bg-emerald-600/20 transition-all"
            >
              Native Capture
            </button>
          )
        }
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-24">
      {/* Profile Header */}
      <section className="relative overflow-hidden bg-slate-900/40 border border-white/5 rounded-[3rem] p-10 backdrop-blur-2xl shadow-2xl">
        <div className="flex flex-col md:flex-row items-center gap-10">
          <div className="relative group/avatar">
            <div className="w-36 h-36 rounded-[2.5rem] overflow-hidden border-4 border-blue-500/20 bg-slate-900 flex items-center justify-center shadow-2xl transition-all duration-500 group-hover/avatar:scale-105">
              {user.avatar ? (
                <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="text-6xl font-black text-slate-800">{user.name?.[0] || 'J'}</div>
              )}
            </div>
            <button 
              onClick={startCamera}
              className="absolute inset-0 bg-blue-600/20 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center rounded-[2.5rem] backdrop-blur-[2px]"
            >
              <Camera className="w-8 h-8 text-white drop-shadow-lg" />
            </button>
          </div>

          <div className="flex-1 text-center md:text-left">
            <h2 className="text-4xl font-black text-white tracking-tight mb-2">{user.name}</h2>
            <p className="text-slate-500 text-sm font-bold uppercase tracking-[0.2em] mb-6">{user.email || 'NEURAL_ENTITY_01'}</p>
            <div className="flex justify-center md:justify-start gap-4">
              <span className="px-4 py-2 bg-blue-500/10 text-blue-500 text-[9px] font-black uppercase tracking-widest rounded-xl border border-blue-500/10">Authorized User</span>
              <span className="px-4 py-2 bg-emerald-500/10 text-emerald-500 text-[9px] font-black uppercase tracking-widest rounded-xl border border-emerald-500/10">Vision Enabled</span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-8">
        {settingsSections.map((section, idx) => (
          <div key={idx} className="space-y-4">
            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] px-4">{section.title}</h2>
            <div className="bg-slate-900/30 border border-white/5 rounded-[2.5rem] overflow-hidden backdrop-blur-md">
              {section.items.map((item, itemIdx) => (
                <div key={itemIdx} className={`flex items-center justify-between p-6 ${itemIdx !== section.items.length - 1 ? 'border-b border-white/5' : ''}`}>
                  <div className="flex items-center gap-5">
                    <div className="p-3 bg-slate-800 rounded-2xl text-blue-500"><item.icon className="w-5 h-5" /></div>
                    <div>
                      <p className="font-bold text-white text-sm">{item.label}</p>
                      <p className="text-[10px] text-slate-600 font-bold uppercase mt-1 tracking-widest">{item.desc}</p>
                    </div>
                  </div>
                  {item.action}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Hidden inputs */}
      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
      <input type="file" ref={nativeCameraRef} className="hidden" accept="image/*" capture="user" onChange={handleFileUpload} />

      {/* Camera Modal */}
      <AnimatePresence>
        {showCamera && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/95 backdrop-blur-3xl">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-slate-900 border border-white/10 p-10 rounded-[3rem] max-w-xl w-full shadow-2xl relative"
            >
              <button onClick={stopCamera} className="absolute top-8 right-8 p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all">
                <X className="w-5 h-5 text-white" />
              </button>

              <h3 className="text-3xl font-black text-white uppercase tracking-tight mb-2">Neural Vision</h3>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-8">Establishing Visual Baseline</p>
              
              <div className="relative aspect-square bg-slate-950 rounded-[2.5rem] overflow-hidden mb-10 border border-white/5 shadow-2xl flex items-center justify-center">
                {isCameraLoading && (
                  <div className="text-center">
                    <RefreshCw className="w-10 h-10 text-blue-500 animate-spin mx-auto mb-4" />
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Waking Sensors...</p>
                  </div>
                )}

                {cameraError && (
                  <div className="text-center p-8">
                    <VideoOff className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <p className="text-sm font-bold text-white mb-2">{cameraError}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase leading-relaxed tracking-widest">
                      Try the "Native Capture" option if your browser blocks direct access.
                    </p>
                  </div>
                )}

                {capturedImage ? (
                  <img src={capturedImage} alt="Captured" className="w-full h-full object-cover" />
                ) : (
                  !cameraError && (
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      muted
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                  )
                )}
              </div>

              {!cameraError && (
                <div className="flex gap-5">
                  {capturedImage ? (
                    <>
                      <button onClick={() => setCapturedImage(null)} className="flex-1 py-5 bg-slate-800 text-white font-black uppercase text-[10px] rounded-2xl">Retake</button>
                      <button onClick={saveCapturedPhoto} className="flex-1 py-5 bg-blue-600 text-white font-black uppercase text-[10px] rounded-2xl shadow-xl shadow-blue-600/20">Establish Identity</button>
                    </>
                  ) : (
                    <button 
                      onClick={capturePhoto}
                      disabled={isCameraLoading}
                      className="w-full py-5 bg-white text-slate-950 font-black uppercase text-[10px] rounded-2xl hover:bg-blue-600 hover:text-white transition-all disabled:opacity-50"
                    >
                      Capture Moment
                    </button>
                  )}
                </div>
              )}

              {cameraError && (
                <button 
                  onClick={() => {
                    setCameraError(null);
                    startCamera();
                  }}
                  className="w-full py-5 bg-white text-slate-950 font-black uppercase text-[10px] rounded-2xl hover:bg-blue-600 hover:text-white transition-all"
                >
                  Retry Connection
                </button>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="pt-10 flex flex-col items-center">
        <button onClick={logout} className="px-8 py-4 bg-red-500/5 text-red-500 border border-red-500/10 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-red-500/10 transition-all">
          Log Out
        </button>
      </div>
    </div>
  );
};

export default Account;
