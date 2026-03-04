
import { createClient } from '@supabase/supabase-js';

export interface LogEntry {
  id: number;
  player_name: string;
  removed_fields: string;
  flag: string;
  created_at: string;
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Initialize Supabase client
// We use a getter to avoid crashing if env vars are missing during build/init
const getSupabase = () => {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase credentials missing. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
    return null;
  }
  return createClient(supabaseUrl, supabaseAnonKey);
};

export const logService = {
  async getLogs(): Promise<LogEntry[]> {
    const supabase = getSupabase();
    if (!supabase) return [];

    try {
      const { data, error } = await supabase
        .from('logs')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching logs from Supabase:', error);
      return [];
    }
  },

  async addLog(log: Omit<LogEntry, 'id' | 'created_at'>): Promise<void> {
    const supabase = getSupabase();
    if (!supabase) {
      console.error('Cannot add log: Supabase client not initialized');
      return;
    }

    try {
      const { error } = await supabase
        .from('logs')
        .insert([log]);

      if (error) throw error;
    } catch (error) {
      console.error('Error adding log to Supabase:', error);
    }
  }
};
