import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, X, Sparkles } from 'lucide-react';

export default function LiveSupport() {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const toggleListening = () => {
    setIsListening(!isListening);
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 w-80 bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
          >
            <div className="p-4 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 border-b border-white/10 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-white font-medium text-sm">AI Voice Assistant</span>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-6 h-64 flex flex-col items-center justify-center text-center space-y-6 relative">
              {/* Decorative background elements */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
              
              <button 
                onClick={toggleListening}
                className={`w-20 h-20 rounded-full flex items-center justify-center relative transition-all duration-300 ${isListening ? 'bg-emerald-500/20' : 'bg-white/5 hover:bg-white/10'}`}
              >
                {isListening && (
                  <>
                    <div className="absolute inset-0 rounded-full border-2 border-emerald-500/50 animate-ping" />
                    <div className="absolute inset-[-10px] rounded-full border border-emerald-500/30 animate-ping" style={{ animationDelay: '0.2s' }} />
                  </>
                )}
                <Mic className={`w-8 h-8 ${isListening ? 'text-emerald-400' : 'text-gray-400'}`} />
              </button>
              
              <div>
                <p className="text-white font-medium text-lg">
                  {isListening ? 'Listening...' : 'Tap to speak'}
                </p>
                <p className="text-gray-400 text-sm mt-2 flex items-center justify-center space-x-1">
                  <Sparkles className="w-3 h-3 text-emerald-400" />
                  <span>Ask about markets or your portfolio</span>
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-emerald-500 hover:bg-emerald-600 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center justify-center text-white z-50 transition-colors group"
      >
        <Mic className="w-6 h-6 group-hover:scale-110 transition-transform" />
      </motion.button>
    </>
  );
}
