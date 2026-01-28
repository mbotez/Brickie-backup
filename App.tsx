
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Jobs } from './pages/Jobs';
import { Finance } from './pages/Finance';
import { Admin } from './pages/Admin';
import { Community } from './pages/Community';
import { HowItWorks } from './pages/HowItWorks';
import { Tools } from './pages/Tools';
import { TradeTools } from './pages/TradeTools';
import { BlogAndInfo } from './pages/BlogAndInfo';
import { TradespersonProfile } from './pages/TradespersonProfile';
import { User, UserRole, Job, FinancialRecord, SupportTicket } from './types';
import { supabase } from './services/supabase';
import { MOCK_USERS, MOCK_JOBS, MOCK_FINANCIALS, MOCK_TICKETS } from './services/mockData';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [jobs, setJobs] = useState<Job[]>(MOCK_JOBS);
  const [financials, setFinancials] = useState<FinancialRecord[]>(MOCK_FINANCIALS);
  const [tickets, setTickets] = useState<SupportTicket[]>(MOCK_TICKETS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: profiles } = await supabase.from('profiles').select('*');
        const { data: dbJobs } = await supabase.from('jobs').select('*').order('postedDate', { ascending: false });
        const { data: dbFinancials } = await supabase.from('financial_records').select('*');
        const { data: dbTickets } = await supabase.from('support_tickets').select('*');
        
        if (profiles && profiles.length > 0) {
          setUsers(prev => {
            const merged = [...prev];
            profiles.forEach((dbUser: any) => {
              const index = merged.findIndex(u => u.id === dbUser.id);
              if (index !== -1) merged[index] = { ...merged[index], ...dbUser };
              else merged.push(dbUser as User);
            });
            return merged;
          });
        }
        
        if (dbJobs && dbJobs.length > 0) {
          setJobs(prev => {
            const merged = [...prev];
            dbJobs.forEach((dbJob: any) => {
              const index = merged.findIndex(j => j.id === dbJob.id);
              if (index !== -1) merged[index] = { ...merged[index], ...dbJob };
              else merged.push(dbJob as Job);
            });
            return merged;
          });
        }
        
        if (dbFinancials && dbFinancials.length > 0) setFinancials(dbFinancials as any);
        if (dbTickets && dbTickets.length > 0) setTickets(dbTickets as any);
      } catch (err) {
        console.error("Supabase initial fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();

    const channel = supabase
      .channel('db-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'jobs' }, (payload) => {
        if (payload.eventType === 'INSERT') setJobs(prev => [payload.new as Job, ...prev]);
        if (payload.eventType === 'UPDATE') setJobs(prev => prev.map(j => j.id === payload.new.id ? payload.new as Job : j));
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, (payload) => {
        if (payload.eventType === 'INSERT') setUsers(prev => [payload.new as User, ...prev]);
        if (payload.eventType === 'UPDATE') setUsers(prev => prev.map(u => u.id === payload.new.id ? payload.new as User : u));
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleSwitchUser = (userId: string | null) => {
    if (userId === null || userId === 'logout') {
      setCurrentUser(null);
      return;
    }
    const user = users.find(u => u.id === userId);
    if (user) setCurrentUser(user);
  };

  const handleLogin = (email: string, password: string): boolean => {
    const user = users.find(u => u.email?.toLowerCase() === email.toLowerCase() && u.password === password);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const handleSignup = async (data: any, role: UserRole = UserRole.HOMEOWNER) => {
    const newUser: User = {
      id: `u${Date.now()}`,
      name: data.name,
      email: data.email,
      password: data.password, 
      role: role,
      isVerified: role === UserRole.TRADESPERSON ? false : true,
      avatarUrl: `https://picsum.photos/100/100?random=${Date.now()}`,
      postcode: data.postcode,
      location: 'UK',
      tradeType: data.tradeType || undefined,
      skills: data.skills || undefined,
      radius: data.radius || 10
    };
    
    const { error } = await supabase.from('profiles').insert([newUser]);
    if (!error) {
      setUsers(prev => [newUser, ...prev]);
      setCurrentUser(newUser); 
      return newUser;
    } else {
      console.error("Signup error:", error);
      alert("Error creating account. Ensure your Supabase table has the 'email', 'password', and 'postcode' columns.");
      return null;
    }
  };

  const handleAddJob = async (job: Job) => {
    setJobs(prev => [job, ...prev]);
    await supabase.from('jobs').insert([job]);
  };

  const handleUpdateJob = async (updatedJob: Job) => {
    setJobs(prev => prev.map(j => j.id === updatedJob.id ? updatedJob : j));
    await supabase.from('jobs').update(updatedJob).eq('id', updatedJob.id);
  };

  if (loading) return (
    <div className="h-screen w-screen flex items-center justify-center bg-cream-50">
       <div className="w-12 h-12 border-4 border-salmon/20 border-t-salmon rounded-full animate-spin"></div>
    </div>
  );

  return (
    <HashRouter>
      <Layout 
        currentUser={currentUser} 
        users={users} 
        onSwitchUser={handleSwitchUser} 
        onSignup={handleSignup}
        onLogin={handleLogin}
      >
        <Routes>
          <Route path="/" element={<Dashboard user={currentUser} jobs={jobs} onSignup={handleSignup} />} />
          <Route path="/jobs" element={<Jobs currentUser={currentUser} users={users} jobs={jobs} addJob={handleAddJob} updateJob={handleUpdateJob} addFinancialRecord={() => {}} onSignup={handleSignup} viewMode="my-projects" />} />
          <Route path="/browse" element={currentUser?.role === 'TRADESPERSON' ? <Jobs currentUser={currentUser} users={users} jobs={jobs} addJob={handleAddJob} updateJob={handleUpdateJob} addFinancialRecord={() => {}} onSignup={handleSignup} viewMode="browse" /> : <Navigate to="/jobs" replace />} />
          <Route path="/jobs/:id" element={<Jobs currentUser={currentUser} users={users} jobs={jobs} addJob={handleAddJob} updateJob={handleUpdateJob} addFinancialRecord={() => {}} onSignup={handleSignup} viewMode="my-projects" />} />
          <Route path="/profile/:id" element={<TradespersonProfile users={users} jobs={jobs} />} />
          <Route path="/tools" element={<Tools />} />
          <Route path="/tools/:tradeId" element={<TradeTools />} />
          <Route path="/community" element={<Community jobs={jobs} />} />
          <Route path="/blog-and-info" element={<BlogAndInfo />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/finance" element={currentUser ? <Finance currentUser={currentUser} records={financials} addRecord={() => {}} /> : <Navigate to="/" replace />} />
          <Route path="/admin" element={currentUser?.role === 'ADMIN' ? <Admin users={users} tickets={tickets} verifyUser={() => {}} resolveTicket={() => {}} /> : <Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
