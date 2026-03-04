import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Database, ArrowLeft, RefreshCw, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { logService, LogEntry } from '../services/logService';

export default function LogPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const data = await logService.getLogs();
      setLogs(data);
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/')}
              className="p-2 hover:bg-white/5 rounded-full transition-colors text-cyan/60 hover:text-cyan"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-white uppercase tracking-tighter flex items-center gap-2">
                <Database className="w-6 h-6 text-cyan" />
                Mission Audit Logs
              </h1>
              <p className="text-xs text-white/40 uppercase tracking-widest mt-1">Central Intelligence Database Access</p>
            </div>
          </div>
          <button
            onClick={fetchLogs}
            className="flex items-center gap-2 px-4 py-2 glass rounded text-xs text-cyan hover:bg-cyan hover:text-charcoal transition-all uppercase font-bold"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </header>

        <div className="glass rounded-xl overflow-hidden neon-border">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10">
                  <th className="p-4 text-left text-[10px] uppercase tracking-widest text-cyan/60 font-bold w-1/6">Player Name</th>
                  <th className="p-4 text-left text-[10px] uppercase tracking-widest text-cyan/60 font-bold w-2/3">Removed Fields</th>
                  <th className="p-4 text-left text-[10px] uppercase tracking-widest text-cyan/60 font-bold w-1/6">The Flag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {logs.length === 0 && !isLoading ? (
                  <tr>
                    <td colSpan={3} className="p-12 text-center text-white/20 uppercase tracking-widest italic">
                      No mission data recorded
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <motion.tr
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      key={log.id}
                      className="hover:bg-white/5 transition-colors group"
                    >
                      <td className="p-4 align-top">
                        <div className="font-bold text-white group-hover:text-cyan transition-colors">{log.player_name}</div>
                        <div className="text-[8px] text-white/20 mt-1">{new Date(log.created_at).toLocaleString()}</div>
                      </td>
                      <td className="p-4 align-top">
                        <div className="text-xs text-white/60 font-mono leading-relaxed">
                          {log.removed_fields || <span className="text-white/10 italic">None</span>}
                        </div>
                      </td>
                      <td className="p-4 align-top">
                        <div className={`text-xs font-bold ${
                          log.flag.includes('Accomplished') ? 'text-green-500' : 
                          log.flag.includes('Failed') ? 'text-red-500' : 'text-amber'
                        }`}>
                          {log.flag}
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <footer className="mt-8 flex items-center justify-between text-[10px] text-white/20 uppercase tracking-widest">
          <div>Total Entries: {logs.length}</div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><ExternalLink className="w-3 h-3" /> Secure Connection</span>
            <span>Encryption: AES-256</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
