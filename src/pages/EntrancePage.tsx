import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Lock } from 'lucide-react';

const TypingText = ({ text, onComplete }: { text: string; onComplete?: () => void }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index < text.length) {
      const timer = setTimeout(() => {
        setDisplayedText((prev) => prev + text[index]);
        setIndex((prev) => prev + 1);
      }, 30);
      return () => clearTimeout(timer);
    } else if (onComplete) {
      onComplete();
    }
  }, [index, text, onComplete]);

  return <span>{displayedText}</span>;
};

export default function EntrancePage() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [showInput, setShowInput] = useState(false);
  const [showBriefing, setShowBriefing] = useState(false);
  const navigate = useNavigate();

  const handleOpen = () => {
    setShowInput(true);
  };

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      setIsOpen(true);
      setShowInput(false);
      setTimeout(() => setShowBriefing(true), 1000);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan/5 rounded-full blur-[120px] pointer-events-none" />

      <AnimatePresence mode="wait">
        {!isOpen && !showInput && (
          <motion.div
            key="box-closed"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.2, opacity: 0 }}
            className="flex flex-col items-center gap-12"
          >
            {/* The Box */}
            <div className="relative w-64 h-64 sm:w-80 sm:h-80">
              <div className="absolute inset-0 bg-[#1A1A1A] rounded-lg shadow-[inset_0_0_40px_rgba(0,0,0,0.8)] border border-white/5 overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/brushed-alum.png')] opacity-20" />
                <div className="absolute top-0 left-0 w-full h-1 bg-cyan/20" />
                <div className="absolute bottom-0 left-0 w-full h-1 bg-cyan/20" />
                <div className="absolute top-0 left-0 w-1 h-full bg-cyan/20" />
                <div className="absolute top-0 right-0 w-1 h-full bg-cyan/20" />
                
                {/* Titanium Edges */}
                <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-white/20" />
                <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-white/20" />
                <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-white/20" />
                <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-white/20" />

                <div className="absolute inset-0 flex items-center justify-center">
                  <Lock className="w-12 h-12 text-cyan/30" />
                </div>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(0,242,255,0.4)' }}
              whileTap={{ scale: 0.95 }}
              onClick={handleOpen}
              className="px-12 py-4 bg-transparent border-2 border-cyan text-cyan font-bold tracking-[0.2em] uppercase transition-all duration-300 hover:bg-cyan hover:text-charcoal"
            >
              Open
            </motion.button>
          </motion.div>
        )}

        {showInput && (
          <motion.div
            key="name-input"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="glass p-8 rounded-xl w-full max-w-md neon-border"
          >
            <h2 className="text-xl mb-6 neon-text uppercase tracking-wider">Identify Yourself</h2>
            <form onSubmit={handleNameSubmit} className="space-y-6">
              <input
                autoFocus
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ENTER ENGLISH NAME..."
                className="w-full bg-black/50 border border-cyan/30 p-4 text-cyan focus:outline-none focus:border-cyan transition-colors placeholder:text-cyan/20"
              />
              <button
                type="submit"
                className="w-full py-4 bg-cyan text-charcoal font-bold uppercase tracking-widest hover:bg-cyan/80 transition-colors"
              >
                Initialize Mission
              </button>
            </form>
          </motion.div>
        )}

        {showBriefing && (
          <motion.div
            key="briefing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-2xl w-full glass p-8 rounded-xl neon-border relative"
          >
            <div className="absolute -top-3 left-8 px-4 bg-charcoal text-cyan text-xs tracking-widest border border-cyan/30">
              MISSION_BRIEFING_V4.2
            </div>
            
            <div className="space-y-6 text-cyan/90 leading-relaxed">
              <p className="text-amber font-bold">TOP SECRET // EYES ONLY</p>
              <div className="min-h-[200px]">
                <TypingText 
                  text={`You are a privacy consultant for X-Care, a platform of Patient Support Program (PSP) that helps chronic illness patients manage their medication deliveries. The previous developer was "thorough." They logged everything into a single central database. The system is currently failing a privacy audit.\n\nYour Mission, ${name}, should you choose to accept it, is to Prune the database. If you delete data required for the delivery bot to function, the system crashes and you fail. If you leave behind "Compromising Traces" (PI not required for the specific task), you won't get the flag.`}
                />
              </div>
              
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 10 }}
                className="flex justify-end"
              >
                <button
                  onClick={() => navigate('/main', { state: { playerName: name } })}
                  className="flex items-center gap-2 text-amber hover:text-amber/80 transition-colors group uppercase tracking-widest font-bold"
                >
                  Accept Mission <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
