
import React, { useState, useEffect, useCallback } from 'react';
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
import { Directory } from './pages/Directory';
import { VerifyEmail } from './pages/VerifyEmail';
import { User, UserRole, Job, JobStatus, FinancialRecord, SupportTicket, Review, Quote, Message } from './types';
import { supabase } from './services/supabase';
import { MOCK_USERS } from './services/mockData';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [financials, setFinancials] = useState<FinancialRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [
        { data: profilesData, error: profilesError },
        { data: jobsData, error: jobsError },
        { data: quotesData },
        { data: messagesData },
        { data: financialsData },
        { data: ticketsData }
      ] = await Promise.all([
        supabase.from('profiles').select('*'),
        supabase.from('jobs').select('*'),
        supabase.from('quotes').select('*'),
        supabase.from('messages').select('*'),
        supabase.from('financial_records').select('*'),
        supabase.from('support_tickets').select('*')
      ]);

      if (profilesError) {
        console.warn("Profiles load warning:", profilesError.message);
      }

      const dbUsers: User[] = (profilesData || []).map(u => ({
        ...u,
        role: u.role as UserRole,
        isVerified: !!u.is_verified,
        emailVerified: !!u.email_verified,
        avatarUrl: u.avatar_url || `https://picsum.photos/200/200?random=${u.id}`,
        tradeType: u.trade_type,
        skills: Array.isArray(u.skills) ? u.skills : [],
        companiesHouseLink: u.companies_house_link,
        proofOfAddressUrl: u.proof_of_address_url,
        proofOfIdentityUrl: u.proof_of_identity_url,
        rating: u.rating ?? undefined
      }));

      // Merge Mock Users with DB users to ensure Admin always exists
      const mergedUsers = [...MOCK_USERS];
      dbUsers.forEach(dbU => {
        const existingIdx = mergedUsers.findIndex(m => m.id === dbU.id || m.email?.toLowerCase() === dbU.email?.toLowerCase());
        if (existingIdx >= 0) {
          mergedUsers[existingIdx] = dbU;
        } else {
          mergedUsers.push(dbU);
        }
      });

      const formattedJobs: Job[] = (jobsData || []).map(j => ({
        ...j,
        homeownerId: j.homeowner_id,
        status: j.status as JobStatus,
        postedDate: Number(j.posted_date),
        assignedTradespersonId: j.assigned_tradesperson_id,
        photoUrls: j.photo_urls,
        pendingVariation: j.pending_variation,
        isPublic: j.is_public,
        quotes: (quotesData || [])
          .filter(q => q.job_id === j.id)
          .map(q => ({
            ...q,
            tradespersonId: q.tradesperson_id
          })),
        messages: (messagesData || [])
          .filter(m => m.job_id === j.id)
          .map(m => ({
            ...m,
            senderId: m.sender_id,
            recipientId: m.recipient_id,
            timestamp: Number(m.timestamp)
          }))
      }));

      setUsers(mergedUsers);
      setJobs(formattedJobs);
      setFinancials(financialsData || []);
      setTickets(ticketsData || []);

      const savedUserId = localStorage.getItem('brickie_user_id');
      if (savedUserId) {
        const found = mergedUsers.find(u => u.id === savedUserId);
        if (found) setCurrentUser(found);
      }
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('brickie_user_id', currentUser.id);
    } else {
      localStorage.removeItem('brickie_user_id');
    }
  }, [currentUser]);

  const handleSwitchUser = useCallback((userId: string | null) => {
    if (userId === null || userId === 'logout') {
      setCurrentUser(null);
      return;
    }
    const user = users.find(u => u.id === userId);
    if (user) setCurrentUser(user);
  }, [users]);

  const handleLogin = useCallback((email: string, password: string): { user?: User; error?: string } => {
    const user = users.find(u => 
      u.email?.toLowerCase().trim() === email.toLowerCase().trim() && 
      String(u.password).trim() === String(password).trim()
    );
    
    if (user) {
      if (!user.emailVerified) {
        return { error: "Please verify your email address before logging in." };
      }
      setCurrentUser(user);
      return { user };
    }
    return { error: "Invalid email or password." };
  }, [users]);

  const handleSignup = useCallback(async (data: any, role: UserRole = UserRole.HOMEOWNER) => {
    const userId = `u${Date.now()}`;
    const newUserRecord = {
      id: userId,
      name: data.name || "Unknown User",
      email: data.email || "",
      password: data.password || "",
      role: role,
      is_verified: role === UserRole.TRADESPERSON ? false : true,
      email_verified: false,
      avatar_url: `https://picsum.photos/200/200?random=${userId}`,
      postcode: data.postcode || null,
      trade_type: data.tradeType || null,
      skills: Array.isArray(data.skills) ? data.skills : [],
      radius: data.radius || 10,
      location: data.location || 'UK',
      rating: null,
      bio: data.bio || '',
      companies_house_link: data.companies_house_link || null
    };

    const { error } = await supabase.from('profiles').insert([newUserRecord]);
    
    if (error) {
      console.error("Signup Database Error:", error);
      throw new Error(`Database Error: ${error.message}. Ensure your 'profiles' table exists.`);
    }

    const newUser: User = {
      ...newUserRecord,
      isVerified: newUserRecord.is_verified,
      emailVerified: newUserRecord.email_verified,
      avatarUrl: newUserRecord.avatar_url,
      tradeType: newUserRecord.trade_type,
      skills: newUserRecord.skills,
      companiesHouseLink: newUserRecord.companies_house_link,
      rating: undefined
    };

    setUsers(prev => [newUser, ...prev]);
    return newUser;
  }, []);

  const handleVerifyEmail = useCallback(async (userId: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({ email_verified: true })
        .eq('id', userId)
        .select()
        .single();

      if (error || !data) {
        console.error("Verification error:", error);
        return false;
      }

      const updatedUser: User = {
        ...data,
        role: data.role as UserRole,
        isVerified: !!data.is_verified,
        emailVerified: !!data.email_verified,
        avatarUrl: data.avatar_url || `https://picsum.photos/200/200?random=${userId}`,
        tradeType: data.trade_type,
        skills: Array.isArray(data.skills) ? data.skills : [],
        companiesHouseLink: data.companies_house_link,
        rating: data.rating ?? undefined
      };

      setUsers(prev => prev.map(u => u.id === userId ? updatedUser : u));
      setCurrentUser(updatedUser);
      return true;
    } catch (e: any) {
      console.error("Verification crash:", e);
      return false;
    }
  }, []);

  const handleUpdateUser = useCallback(async (updatedUser: User) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: updatedUser.name,
          bio: updatedUser.bio,
          trade_type: updatedUser.tradeType,
          location: updatedUser.location,
          radius: updatedUser.radius,
          skills: updatedUser.skills,
          is_verified: updatedUser.isVerified
        })
        .eq('id', updatedUser.id);

      if (error) throw error;
      
      setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
      if (currentUser?.id === updatedUser.id) setCurrentUser(updatedUser);
    } catch (e: any) {
      alert(`Update failed: ${e.message}`);
    }
  }, [currentUser]);

  const handleAddJob = useCallback(async (job: Job) => {
    try {
      // Clean up homeowner_id: if it's an empty string or 'guest', send null.
      // Database foreign keys allow NULL but not invalid strings.
      const homeownerId = (job.homeownerId && job.homeownerId !== 'guest') ? job.homeownerId : null;

      const { error } = await supabase.from('jobs').insert([{
        id: job.id,
        homeowner_id: homeownerId,
        title: job.title,
        description: job.description,
        location: job.location,
        postcode: job.postcode,
        urgency: job.urgency,
        category: job.category,
        status: job.status,
        posted_date: job.postedDate,
        photo_urls: job.photoUrls || null,
        is_public: job.isPublic || false
      }]);

      if (error) {
        if (error.message.includes("is_public")) {
          throw new Error("Supabase schema mismatch: Please ensure the 'is_public' column exists in your 'jobs' table.");
        }
        if (error.message.includes("homeowner_id")) {
           throw new Error(`Database Error: The user ID '${job.homeownerId}' is invalid or doesn't exist in profiles.`);
        }
        throw error;
      }
      setJobs(prev => [job, ...prev]);
    } catch (e: any) {
      alert(`Job post failed: ${e.message}`);
      console.error("Full Error:", e);
    }
  }, []);

  const handleUpdateJob = useCallback(async (updatedJob: Job) => {
    try {
      const { error: jobError } = await supabase
        .from('jobs')
        .update({
          status: updatedJob.status,
          assigned_tradesperson_id: updatedJob.assignedTradespersonId,
          description: updatedJob.description,
          pending_variation: updatedJob.pendingVariation || null
        })
        .eq('id', updatedJob.id);

      if (jobError) throw jobError;

      if (updatedJob.quotes.length > 0) {
        await supabase.from('quotes').upsert(
          updatedJob.quotes.map(q => ({
            id: q.id,
            job_id: updatedJob.id,
            tradesperson_id: q.tradespersonId,
            labor: q.labor,
            description: q.description,
            status: q.status
          }))
        );
      }

      if (updatedJob.messages.length > 0) {
        await supabase.from('messages').upsert(
          updatedJob.messages.map(m => ({
            id: m.id,
            job_id: updatedJob.id,
            sender_id: m.senderId,
            recipient_id: m.recipientId,
            text: m.text,
            timestamp: m.timestamp
          }))
        );
      }

      setJobs(prev => prev.map(j => j.id === updatedJob.id ? updatedJob : j));
    } catch (e: any) {
      alert(`Update job failed: ${e.message}`);
    }
  }, []);

  const handleDeleteJob = useCallback(async (jobId: string) => {
    try {
      const { error } = await supabase.from('jobs').delete().eq('id', jobId);
      if (error) throw error;
      setJobs(prev => prev.filter(j => j.id !== jobId));
    } catch (e: any) {
      alert(`Delete failed: ${e.message}`);
    }
  }, []);

  const handleAddReview = useCallback(async (jobId: string, review: Review) => {
    const job = jobs.find(j => j.id === jobId);
    if (!job) return;
    await handleUpdateJob({ ...job, status: JobStatus.PAID, review });
  }, [jobs, handleUpdateJob]);

  const handleVerifyUser = useCallback((userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) handleUpdateUser({ ...user, isVerified: true });
  }, [users, handleUpdateUser]);

  const handleResolveTicket = useCallback(async (ticketId: string) => {
    try {
      const { error } = await supabase.from('support_tickets').update({ status: 'RESOLVED' }).eq('id', ticketId);
      if (error) throw error;
      setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: 'RESOLVED' } : t));
    } catch (e: any) {
      alert(`Ticket update failed: ${e.message}`);
    }
  }, []);

  const handleAddFinancialRecord = useCallback(async (record: FinancialRecord) => {
    try {
      const { error } = await supabase.from('financial_records').insert([{
        id: record.id,
        tradesperson_id: record.tradespersonId,
        type: record.type,
        amount: record.amount,
        category: record.category,
        date: record.date,
        description: record.description
      }]);
      if (error) throw error;
      setFinancials(prev => [...prev, record]);
    } catch (e: any) {
      alert(`Finance log failed: ${e.message}`);
    }
  }, []);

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
          <Route path="/directory" element={<Directory users={users} />} />
          <Route path="/jobs" element={<Jobs currentUser={currentUser} users={users} jobs={jobs} addJob={handleAddJob} updateJob={handleUpdateJob} deleteJob={handleDeleteJob} addReview={handleAddReview} addFinancialRecord={handleAddFinancialRecord} onSignup={handleSignup} onLogin={handleLogin} viewMode="my-projects" />} />
          <Route path="/browse" element={currentUser?.role === 'TRADESPERSON' ? <Jobs currentUser={currentUser} users={users} jobs={jobs} addJob={handleAddJob} updateJob={handleUpdateJob} deleteJob={handleDeleteJob} addReview={handleAddReview} addFinancialRecord={handleAddFinancialRecord} onSignup={handleSignup} onLogin={handleLogin} viewMode="browse" /> : <Navigate to="/jobs" replace />} />
          <Route path="/jobs/:id" element={<Jobs currentUser={currentUser} users={users} jobs={jobs} addJob={handleAddJob} updateJob={handleUpdateJob} deleteJob={handleDeleteJob} addReview={handleAddReview} addFinancialRecord={handleAddFinancialRecord} onSignup={handleSignup} onLogin={handleLogin} viewMode="my-projects" />} />
          <Route path="/profile/:id" element={<TradespersonProfile currentUser={currentUser} users={users} jobs={jobs} onUpdateUser={handleUpdateUser} />} />
          <Route path="/verify/:userId" element={<VerifyEmail onVerify={handleVerifyEmail} />} />
          <Route path="/tools" element={<Tools />} />
          <Route path="/tools/:tradeId" element={<TradeTools />} />
          <Route path="/community" element={<Community jobs={jobs} currentUser={currentUser} addJob={handleAddJob} />} />
          <Route path="/blog-and-info" element={<BlogAndInfo />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/finance" element={currentUser ? <Finance currentUser={currentUser} records={financials} addRecord={handleAddFinancialRecord} /> : <Navigate to="/" replace />} />
          <Route path="/admin" element={currentUser?.role === 'ADMIN' ? <Admin users={users} tickets={tickets} verifyUser={handleVerifyUser} resolveTicket={handleResolveTicket} /> : <Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
