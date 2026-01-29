
import { createClient } from '@supabase/supabase-js';

// Access variables via import.meta.env for Vite
// You can set these in Vercel as VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
const SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL || 'https://oxmefonyqqtljdluwyng.supabase.co';
const SUPABASE_ANON_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im94bWVmb255cXF0bGpkbHV3eW5nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk2MDg1NDUsImV4cCI6MjA4NTE4NDU0NX0.I8xiGqVXTP77FyTWPBC96IPjNNy0NiEhNXgAC1V6IWc';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
