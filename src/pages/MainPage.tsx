import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Trash2, CheckCircle, AlertTriangle, XCircle, Send } from 'lucide-react';
import { logService } from '../services/logService';

interface DataField {
  id: string;
  name: string;
  example: string;
  purpose: string;
  isEssential: boolean;
}

const INITIAL_FIELDS: DataField[] = [
  { id: '1', name: 'patient_id', example: 'UUID-9921-X', purpose: 'System Indexing', isEssential: true },
  { id: '2', name: 'full_name', example: 'Jonathan Q. Arbuckle', purpose: 'Identity', isEssential: true },
  { id: '3', name: 'shipping_addr', example: '123 Maple St, Unit 4', purpose: 'Physical Delivery', isEssential: true },
  { id: '4', name: 'blood_type', example: 'O-Negative', purpose: 'Medical Record', isEssential: false },
  { id: '5', name: 'last_4_ssn', example: '6672', purpose: 'Identity Verification', isEssential: false },
  { id: '6', name: 'medication_id', example: 'RX-990', purpose: 'Order Processing', isEssential: true },
  { id: '7', name: 'daily_mood_score', example: '7/10', purpose: 'Wellness Tracking', isEssential: false },
  { id: '8', name: 'gps_realtime', example: '40.7128° N, 74.0060° W', purpose: 'Fleet Tracking', isEssential: false },
  { id: '9', name: 'emergency_contact', example: 'Liz Wilson (555-0199)', purpose: 'Safety', isEssential: false },
];

export default function MainPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const playerName = location.state?.playerName || 'Agent';
  
  const [fields, setFields] = useState<DataField[]>(INITIAL_FIELDS);
  const [removedFields, setRemovedFields] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'success' | 'failed' | 'incomplete'>('idle');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!location.state?.playerName) {
      navigate('/');
    }
  }, [location.state, navigate]);

  const handleAction = (id: string, action: 'keep' | 'remove') => {
    if (action === 'remove') {
      setRemovedFields(prev => [...prev, fields.find(f => f.id === id)?.name || '']);
      setFields(prev => prev.filter(f => f.id !== id));
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    // Logic:
    // 1. Check if any essential fields were removed
    const essentialFields = INITIAL_FIELDS.filter(f => f.isEssential).map(f => f.name);
    const removedEssential = removedFields.filter(name => essentialFields.includes(name));
    
    // 2. Check if all non-essential fields were removed
    const nonEssentialFields = INITIAL_FIELDS.filter(f => !f.isEssential).map(f => f.name);
    const remainingNonEssential = fields.filter(f => !f.isEssential);

    let finalFlag = '';
    let finalStatus: 'success' | 'failed' | 'incomplete' = 'success';

    if (removedEssential.length > 0) {
      finalStatus = 'failed';
      finalFlag = '☠️Your System Failed ☠️';
    } else if (remainingNonEssential.length > 0) {
      finalStatus = 'incomplete';
      finalFlag = '👁️🗨️ Audit is Watching You 👁️🗨️';
    } else {
      finalStatus = 'success';
      finalFlag = '🚩Data Minimization Accomplished 🚩';
    }

    setStatus(finalStatus);

    // Log to server/localStorage
    try {
      await logService.addLog({
        player_name: playerName,
        removed_fields: removedFields.join(', '),
        flag: finalFlag
      });
    } catch (error) {
      console.error('Failed to log:', error);
    }

    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-5 h-5 text-cyan" />
            <span className="text-xs tracking-[0.3em] text-cyan/60 uppercase">System Pruning Interface v1.0</span>
          </div>
          <h1 className="text-3xl font-bold neon-text uppercase tracking-tighter">Mission: Data Minimization</h1>
          <p className="text-cyan/60 mt-2 max-w-xl">
            The current dataset is over-exposed. Remove unnecessary PI to reveal the hidden Flag. 
            <span className="text-amber ml-2">Agent: {playerName}</span>
          </p>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-cyan/40 uppercase tracking-widest">System Status</div>
          <div className="flex items-center gap-2 justify-end">
            <div className="w-2 h-2 rounded-full bg-cyan animate-pulse" />
            <span className="text-cyan text-sm">ENCRYPTED_LINK_ACTIVE</span>
          </div>
        </div>
      </header>

      {/* Data Table */}
      <div className="glass rounded-xl overflow-hidden neon-border mb-8">
        <div className="grid grid-cols-12 gap-4 p-4 bg-white/5 border-b border-white/10 text-[10px] uppercase tracking-widest text-cyan/60 font-bold">
          <div className="col-span-3">Field Name</div>
          <div className="col-span-3">Data Example</div>
          <div className="col-span-4">Purpose</div>
          <div className="col-span-2 text-right">Action</div>
        </div>

        <div className="divide-y divide-white/5">
          <AnimatePresence>
            {fields.map((field) => (
              <motion.div
                key={field.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 100, filter: 'blur(10px)' }}
                className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-white/5 transition-colors group"
              >
                <div className="col-span-3 font-bold text-cyan">{field.name}</div>
                <div className="col-span-3 text-sm text-white/60 font-mono">{field.example}</div>
                <div className="col-span-4 text-xs text-white/40 italic">{field.purpose}</div>
                <div className="col-span-2 flex justify-end">
                  <button
                    onClick={() => handleAction(field.id, 'remove')}
                    className="p-2 rounded border border-red-500/20 text-red-500/40 hover:text-red-500 hover:border-red-500 transition-all flex items-center gap-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {fields.length === 0 && (
            <div className="p-12 text-center text-cyan/20 uppercase tracking-widest">
              Database Empty
            </div>
          )}
        </div>
      </div>

      {/* Footer / Submit */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex-1 w-full">
          <div className="text-[10px] text-cyan/40 uppercase tracking-widest mb-2">Flag Output</div>
          <div className="glass p-6 rounded-xl border-dashed border-2 border-white/10 min-h-[100px] flex items-center justify-center relative overflow-hidden">
            <AnimatePresence mode="wait">
              {status === 'idle' ? (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-3 text-white/20"
                >
                  <Lock className="w-5 h-5" />
                  <span className="tracking-widest uppercase text-sm">Awaiting Submission...</span>
                </motion.div>
              ) : (
                <motion.div
                  key={status}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center gap-2"
                >
                  {status === 'success' && (
                    <>
                      <CheckCircle className="w-8 h-8 text-green-500 mb-2" />
                      <span className="text-xl font-bold text-green-500 tracking-tighter">🚩Data Minimization Accomplished 🚩</span>
                    </>
                  )}
                  {status === 'failed' && (
                    <>
                      <XCircle className="w-8 h-8 text-red-500 mb-2" />
                      <span className="text-xl font-bold text-red-500 tracking-tighter">☠️Your System Failed ☠️</span>
                    </>
                  )}
                  {status === 'incomplete' && (
                    <>
                      <AlertTriangle className="w-8 h-8 text-amber mb-2" />
                      <span className="text-xl font-bold text-amber tracking-tighter">👁️🗨️ Audit is Watching You 👁️🗨️</span>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Background scanline for flag area */}
            <div className="absolute inset-0 pointer-events-none opacity-10 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || status !== 'idle'}
            className={`px-12 py-6 rounded-lg font-bold uppercase tracking-[0.3em] flex items-center gap-3 transition-all ${
              status !== 'idle' 
                ? 'bg-white/5 text-white/20 cursor-not-allowed' 
                : 'bg-cyan text-charcoal hover:bg-cyan/80 shadow-[0_0_20px_rgba(0,242,255,0.3)]'
            }`}
          >
            {isSubmitting ? 'Processing...' : 'Submit'} <Send className="w-5 h-5" />
          </button>
          
          {status !== 'idle' && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => {
                setFields(INITIAL_FIELDS);
                setRemovedFields([]);
                setStatus('idle');
              }}
              className="px-6 py-3 bg-amber/20 border border-amber text-amber hover:bg-amber hover:text-charcoal transition-all rounded font-bold uppercase tracking-widest text-xs shadow-[0_0_15px_rgba(255,184,0,0.2)]"
            >
              Retry Mission
            </motion.button>
          )}
        </div>
      </div>
      
      <div className="mt-12 text-center">
        <button 
          onClick={() => navigate('/logs')}
          className="text-[10px] text-white/20 hover:text-cyan transition-colors uppercase tracking-[0.5em]"
        >
          Access Audit Logs
        </button>
      </div>
    </div>
  );
}

function Lock(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
