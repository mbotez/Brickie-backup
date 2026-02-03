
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
import { Messages } from './pages/Messages';
import { Settings } from './pages/Settings';
import { Support } from './pages/Support';
import { User, UserRole, Job, JobStatus, FinancialRecord, SupportTicket, Review, Quote, Message, TicketResponse } from './types';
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
        { data: profilesData },
        { data: jobsData },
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

      const mergedUsers = [...MOCK_USERS];
      dbUsers.forEach(dbU => {
        const existingIdx = mergedUsers.findIndex(m => m.id === dbU.id);
        if (existingIdx >= 0) mergedUsers[existingIdx] = dbU;
        else mergedUsers.push(dbU);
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

      const formattedTickets: SupportTicket[] = (ticketsData || []).map(t => ({
        ...t,
        userId: t.user_id,
        jobId: t.job_id,
        photoUrls: t.photo_urls,
        responses: Array.isArray(t.responses) ? t.responses : []
      }));

      setUsers(mergedUsers);
      setJobs(formattedJobs);
      setFinancials(financialsData || []);
      setTickets(formattedTickets);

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
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      if (!user.emailVerified) return { error: "Please verify your email." };
      setCurrentUser(user);
      return { user };
    }
    return { error: "Invalid credentials." };
  }, [users]);

  const handleSignup = useCallback(async (data: any, role: UserRole = UserRole.HOMEOWNER) => {
    const userId = `u${Date.now()}`;
    const newUserRecord = {
      id: userId,
      name: data.name,
      email: data.email,
      password: data.password,
      role: role,
      is_verified: role !== UserRole.TRADESPERSON,
      email_verified: false,
      avatar_url: `https://picsum.photos/200/200?random=${userId}`,
      postcode: data.postcode,
      trade_type: data.tradeType,
      skills: data.skills || [],
      location: data.location || 'UK'
    };

    const { error } = await supabase.from('profiles').insert([newUserRecord]);
    if (error) throw error;

    const newUser: User = { ...newUserRecord, isVerified: newUserRecord.is_verified, emailVerified: false, avatarUrl: newUserRecord.avatar_url, tradeType: newUserRecord.trade_type };
    setUsers(prev => [newUser, ...prev]);
    return newUser;
  }, []);

  const handleVerifyEmail = useCallback(async (userId: string): Promise<boolean> => {
    const { error } = await supabase.from('profiles').update({ email_verified: true }).eq('id', userId);
    if (error) return false;
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, emailVerified: true } : u));
    return true;
  }, []);

  const handleUpdateUser = useCallback(async (updatedUser: User) => {
    const { error } = await supabase.from('profiles').update({ name: updatedUser.name, bio: updatedUser.bio, is_verified: updatedUser.isVerified }).eq('id', updatedUser.id);
    if (error) throw error;
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
  }, []);

  const handleAddJob = useCallback(async (job: Job) => {
    const { error } = await supabase.from('jobs').insert([{
      id: job.id,
      homeowner_id: job.homeownerId,
      title: job.title,
      description: job.description,
      location: job.location,
      postcode: job.postcode,
      urgency: job.urgency,
      category: job.category,
      status: job.status,
      posted_date: job.postedDate,
      is_public: job.isPublic,
      photo_urls: job.photoUrls
    }]);
    if (error) throw error;
    setJobs(prev => [job, ...prev]);
  }, []);

  const handleUpdateJob = useCallback(async (updatedJob: Job) => {
    try {
      const { error: jobError } = await supabase
        .from('jobs')
        .update({
          status: updatedJob.status,
          assigned_tradesperson_id: updatedJob.assignedTradespersonId,
          description: updatedJob.description,
          pending_variation: updatedJob.pendingVariation,
          review: updatedJob.review
        })
        .eq('id', updatedJob.id);

      if (jobError) throw jobError;

      if (updatedJob.quotes && updatedJob.quotes.length > 0) {
        const quotesToUpsert = updatedJob.quotes.map(q => ({
          id: q.id,
          job_id: updatedJob.id,
          tradesperson_id: q.tradespersonId,
          labor: q.labor,
          description: q.description || 'Project Quote',
          status: q.status
        }));
        await supabase.from('quotes').upsert(quotesToUpsert);
      }

      if (updatedJob.messages && updatedJob.messages.length > 0) {
        const msgs = updatedJob.messages.map(m => ({
          id: m.id,
          job_id: updatedJob.id,
          sender_id: m.senderId,
          recipient_id: m.recipientId,
          text: m.text,
          timestamp: m.timestamp
        }));
        await supabase.from('messages').upsert(msgs);
      }

      setJobs(prev => prev.map(j => j.id === updatedJob.id ? updatedJob : j));
    } catch (e: any) {
      console.error("Update failed:", e);
      alert(`Operation failed: ${e.message}`);
      throw e;
    }
  }, []);

  const handleDeleteJob = useCallback(async (jobId: string) => {
    await supabase.from('jobs').delete().eq('id', jobId);
    setJobs(prev => prev.filter(j => j.id !== jobId));
  }, []);

  const handleAddReview = useCallback(async (jobId: string, review: Review) => {
    const job = jobs.find(j => j.id === jobId);
    if (job) await handleUpdateJob({ ...job, status: JobStatus.PAID, review });
  }, [jobs, handleUpdateJob]);

  const handleAddFinancialRecord = useCallback(async (record: FinancialRecord) => {
    await supabase.from('financial_records').insert([record]);
    setFinancials(prev => [...prev, record]);
  }, []);

  const handleAddSupportTicket = useCallback(async (ticket: SupportTicket) => {
    const payload = {
      id: ticket.id,
      user_id: ticket.userId,
      job_id: ticket.jobId,
      subject: ticket.subject,
      description: ticket.description,
      status: ticket.status,
      type: ticket.type,
      photo_urls: ticket.photoUrls || [],
      responses: ticket.responses || []
    };

    const { error } = await supabase.from('support_tickets').insert([payload]);
    
    if (error) {
      console.error("Full Support Ticket Error:", error);
      throw error;
    }
    setTickets(prev => [...prev, ticket]);
  }, []);

  const handleResolveTicket = useCallback(async (ticketId: string) => {
    const { error } = await supabase
      .from('support_tickets')
      .update({ status: 'RESOLVED' })
      .eq('id', ticketId);
    
    if (error) throw error;
    setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: 'RESOLVED' } : t));
  }, []);

  const handleRespondToTicket = useCallback(async (ticketId: string, response: TicketResponse) => {
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    const updatedResponses = [...(ticket.responses || []), response];
    const { error } = await supabase
      .from('support_tickets')
      .update({ responses: updatedResponses })
      .eq('id', ticketId);

    if (error) throw error;
    setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, responses: updatedResponses } : t));
  }, [tickets]);

  const handleVerifyUser = useCallback(async (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      const updated = { ...user, isVerified: true };
      await handleUpdateUser(updated);
    }
  }, [users, handleUpdateUser]);

  if (loading) return <div className="h-screen flex items-center justify-center bg-cream-50"><div className="w-12 h-12 border-4 border-salmon/20 border-t-salmon rounded-full animate-spin"></div></div>;

  return (
    <HashRouter>
      <Layout currentUser={currentUser} users={users} onSwitchUser={handleSwitchUser} onSignup={handleSignup} onLogin={handleLogin}>
        <Routes>
          <Route path="/" element={<Dashboard user={currentUser} jobs={jobs} onSignup={handleSignup} />} />
          <Route path="/directory" element={<Directory users={users} />} />
          <Route path="/jobs" element={<Jobs currentUser={currentUser} users={users} jobs={jobs} addJob={handleAddJob} updateJob={handleUpdateJob} deleteJob={handleDeleteJob} addReview={handleAddReview} addFinancialRecord={handleAddFinancialRecord} addSupportTicket={handleAddSupportTicket} onSignup={handleSignup} onLogin={handleLogin} viewMode="my-projects" />} />
          <Route path="/browse" element={<Jobs currentUser={currentUser} users={users} jobs={jobs} addJob={handleAddJob} updateJob={handleUpdateJob} deleteJob={handleDeleteJob} addReview={handleAddReview} addFinancialRecord={handleAddFinancialRecord} addSupportTicket={handleAddSupportTicket} onSignup={handleSignup} onLogin={handleLogin} viewMode="browse" />} />
          <Route path="/jobs/:id" element={<Jobs currentUser={currentUser} users={users} jobs={jobs} addJob={handleAddJob} updateJob={handleUpdateJob} deleteJob={handleDeleteJob} addReview={handleAddReview} addFinancialRecord={handleAddFinancialRecord} addSupportTicket={handleAddSupportTicket} onSignup={handleSignup} onLogin={handleLogin} viewMode="my-projects" />} />
          <Route path="/profile/:id" element={<TradespersonProfile currentUser={currentUser} users={users} jobs={jobs} onUpdateUser={handleUpdateUser} />} />
          <Route path="/verify/:userId" element={<VerifyEmail onVerify={handleVerifyEmail} />} />
          <Route path="/tools" element={<Tools />} />
          <Route path="/tools/:tradeId" element={<TradeTools />} />
          <Route path="/community" element={<Community jobs={jobs} currentUser={currentUser} addJob={handleAddJob} />} />
          <Route path="/blog-and-info" element={<BlogAndInfo />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/messages" element={currentUser ? <Messages currentUser={currentUser} jobs={jobs} users={users} updateJob={handleUpdateJob} /> : <Navigate to="/" replace />} />
          <Route path="/settings" element={currentUser ? <Settings currentUser={currentUser} onUpdateUser={handleUpdateUser} /> : <Navigate to="/" replace />} />
          <Route path="/support" element={currentUser ? <Support currentUser={currentUser} tickets={tickets} jobs={jobs} users={users} addSupportTicket={handleAddSupportTicket} respondToTicket={handleRespondToTicket} /> : <Navigate to="/" replace />} />
          <Route path="/finance" element={currentUser ? <Finance currentUser={currentUser} records={financials} addRecord={handleAddFinancialRecord} /> : <Navigate to="/" replace />} />
          <Route path="/admin" element={currentUser?.role === 'ADMIN' ? <Admin users={users} tickets={tickets} verifyUser={handleVerifyUser} resolveTicket={handleResolveTicket} respondToTicket={handleRespondToTicket} adminUser={currentUser} /> : <Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
