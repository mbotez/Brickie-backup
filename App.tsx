import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Jobs } from './pages/Jobs';
import { Finance } from './pages/Finance';
import { Admin } from './pages/Admin';
import { AdminJobs } from './pages/AdminJobs';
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
import { MOCK_USERS, MOCK_TICKETS } from './services/mockData';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [financials, setFinancials] = useState<FinancialRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>(MOCK_TICKETS);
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

      // Merge Users
      const dbUsers: User[] = (profilesData || []).map(u => ({
        ...u,
        id: u.id,
        name: u.name,
        email: u.email,
        password: u.password,
        role: u.role as UserRole,
        isVerified: !!u.is_verified,
        emailVerified: !!u.email_verified,
        avatarUrl: u.avatar_url || `https://picsum.photos/200/200?random=${u.id}`,
        tradeType: u.trade_type,
        skills: Array.isArray(u.skills) ? u.skills : [],
        phoneNumber: u.phone_number,
        companies_house_link: u.companies_house_link,
        proof_of_address_url: u.proof_of_address_url,
        proof_of_identity_url: u.proof_of_identity_url,
        rating: u.rating ?? undefined
      }));

      const mergedUsers = [...MOCK_USERS];
      dbUsers.forEach(dbU => {
        const existingIdx = mergedUsers.findIndex(m => m.id === dbU.id);
        if (existingIdx >= 0) mergedUsers[existingIdx] = dbU;
        else mergedUsers.push(dbU);
      });

      // Format Jobs
      const formattedJobs: Job[] = (jobsData || []).map(j => ({
        ...j,
        homeownerId: j.homeowner_id || '',
        status: j.status as JobStatus,
        postedDate: Number(j.posted_date),
        assignedTradespersonId: j.assigned_tradesperson_id,
        photoUrls: j.photo_urls,
        pendingVariation: j.pending_variation,
        isPublic: j.is_public,
        paintProc: j.paint_procurement,
        paintType: j.paint_type,
        diagnosticData: j.diagnostic_data,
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
            recipientId: m.recipientId,
            timestamp: Number(m.timestamp)
          }))
      }));

      // Format & Merge Tickets
      const formattedTickets: SupportTicket[] = (ticketsData || []).map(t => ({
        ...t,
        userId: t.user_id,
        jobId: t.job_id,
        photoUrls: t.photo_urls,
        responses: Array.isArray(t.responses) ? t.responses : []
      }));

      const mergedTickets = [...MOCK_TICKETS];
      formattedTickets.forEach(ft => {
        const existingIdx = mergedTickets.findIndex(m => m.id === ft.id);
        if (existingIdx >= 0) mergedTickets[existingIdx] = ft;
        else mergedTickets.push(ft);
      });

      setUsers(mergedUsers);
      setJobs(formattedJobs);
      setFinancials(financialsData || []);
      setTickets(mergedTickets);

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
    const user = users.find(u => u.email?.toLowerCase() === email.toLowerCase() && u.password === password);
    if (user) {
      // Logic modified to allow login even if unverified, restricted view handled in Jobs component
      setCurrentUser(user);
      return { user };
    }
    return { error: "Wrong username or password" };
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
      email_verified: true, 
      avatar_url: `https://picsum.photos/200/200?random=${userId}`,
      postcode: data.postcode,
      trade_type: data.trade_type,
      skills: data.skills || [],
      location: data.location || 'UK',
      phone_number: data.phoneNumber,
      companies_house_link: data.companiesHouseLink,
      proof_of_address_url: data.proofOfAddressUrl,
      proof_of_identity_url: data.proofOfIdentityUrl
    };

    const { error } = await supabase.from('profiles').insert([newUserRecord]);
    if (error) throw error;

    const newUser: User = { 
      ...newUserRecord, 
      isVerified: newUserRecord.is_verified, 
      emailVerified: true, 
      avatarUrl: newUserRecord.avatar_url, 
      tradeType: newUserRecord.trade_type,
      phoneNumber: newUserRecord.phone_number,
      companiesHouseLink: newUserRecord.companies_house_link,
      proofOfAddressUrl: newUserRecord.proof_of_address_url,
      proofOfIdentityUrl: newUserRecord.proof_of_identity_url
    };
    setUsers(prev => [newUser, ...prev]);
    setCurrentUser(newUser);
    return newUser;
  }, []);

  const handleUpdateJob = useCallback(async (updatedJob: Job) => {
    try {
      // Step 1: Update Job record (removing 'messages' column which doesn't exist)
      const { error: jobError } = await supabase
        .from('jobs')
        .update({
          homeowner_id: updatedJob.homeownerId || null,
          status: updatedJob.status,
          assigned_tradesperson_id: updatedJob.assignedTradespersonId,
          description: updatedJob.description,
          pending_variation: updatedJob.pendingVariation,
          review: updatedJob.review,
          paint_procurement: updatedJob.paintProc,
          paint_type: updatedJob.paintType,
          diagnostic_data: updatedJob.diagnosticData
          // messages column removed here
        })
        .eq('id', updatedJob.id);

      if (jobError) throw jobError;

      // Step 2: Upsert Quotes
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

      // Step 3: Upsert Messages (Correct way to persist messages in separate table)
      if (updatedJob.messages && updatedJob.messages.length > 0) {
        const messagesToUpsert = updatedJob.messages.map(m => ({
          id: m.id,
          job_id: updatedJob.id,
          sender_id: m.senderId,
          // Fixed: changed m.recipient_id to m.recipientId to match the Message interface
          recipient_id: m.recipientId,
          text: m.text,
          timestamp: m.timestamp
        }));
        await supabase.from('messages').upsert(messagesToUpsert);
      }

      setJobs(prev => prev.map(j => j.id === updatedJob.id ? updatedJob : j));
    } catch (e: any) {
      console.error("Update failed:", e);
      alert(`Operation failed: ${e.message}`);
      throw e;
    }
  }, []);

  const handleUpdateUser = useCallback(async (updatedUser: User) => {
    try {
      const payload = {
        name: updatedUser.name,
        role: updatedUser.role,
        is_verified: updatedUser.isVerified,
        email_verified: updatedUser.emailVerified,
        avatar_url: updatedUser.avatarUrl,
        postcode: updatedUser.postcode,
        trade_type: updatedUser.tradeType,
        skills: updatedUser.skills,
        location: updatedUser.location,
        phone_number: updatedUser.phoneNumber,
        companies_house_link: updatedUser.companiesHouseLink,
        proof_of_address_url: updatedUser.proofOfAddressUrl,
        proof_of_identity_url: updatedUser.proofOfIdentityUrl,
        bio: updatedUser.bio,
        radius: updatedUser.radius,
        rating: updatedUser.rating
      };

      const { error } = await supabase
        .from('profiles')
        .update(payload)
        .eq('id', updatedUser.id);

      if (error) throw error;

      setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
      if (currentUser?.id === updatedUser.id) {
        setCurrentUser(updatedUser);
      }
    } catch (e: any) {
      console.error("User update failed:", e);
      alert(`Operation failed: ${e.message}`);
      throw e;
    }
  }, [currentUser]);

  const handleAddReview = useCallback(async (jobId: string, review: Review) => {
    const job = jobs.find(j => j.id === jobId);
    if (!job || !job.assignedTradespersonId) return;

    // 1. Update the job with the review data
    const updatedJob = { ...job, review };
    await handleUpdateJob(updatedJob);

    // 2. Recalculate and update the tradesperson's overall rating
    const tradesperson = users.find(u => u.id === job.assignedTradespersonId);
    if (tradesperson) {
      const allJobsWithReviews = jobs.map(j => j.id === jobId ? updatedJob : j)
        .filter(j => j.assignedTradespersonId === tradesperson.id && j.review);
      
      if (allJobsWithReviews.length > 0) {
        const totalScore = allJobsWithReviews.reduce((acc, j) => {
          const r = j.review!;
          const avg = (r.quality + r.communication + r.timeliness) / 3;
          return acc + avg;
        }, 0);
        
        const newAverage = Number((totalScore / allJobsWithReviews.length).toFixed(1));
        await handleUpdateUser({ ...tradesperson, rating: newAverage });
      }
    }
  }, [jobs, users, handleUpdateJob, handleUpdateUser]);

  const handleAddJob = useCallback(async (job: Job) => {
    const payload = {
      id: job.id,
      homeowner_id: job.homeownerId || null,
      title: job.title,
      description: job.description,
      location: job.location,
      postcode: job.postcode,
      urgency: job.urgency,
      category: job.category,
      status: job.status,
      posted_date: job.postedDate,
      is_public: job.isPublic,
      photo_urls: job.photoUrls,
      guest_name: job.guestName,
      guest_email: job.guestEmail,
      paint_procurement: job.paintProc,
      paint_type: job.paintType,
      diagnostic_data: job.diagnosticData
    };

    const { error } = await supabase.from('jobs').insert([payload]);
    if (error) throw error;
    setJobs(prev => [job, ...prev]);
  }, []);

  const handleDeleteJob = useCallback(async (jobId: string) => {
    await supabase.from('jobs').delete().eq('id', jobId);
    setJobs(prev => prev.filter(j => j.id !== jobId));
  }, []);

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
    if (error) throw error;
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

  const handleVerifyEmail = useCallback(async (userId: string): Promise<boolean> => {
    const { error } = await supabase.from('profiles').update({ email_verified: true }).eq('id', userId);
    if (error) return false;
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, emailVerified: true } : u));
    return true;
  }, []);

  if (loading) return <div className="h-screen flex items-center justify-center bg-cream-50"><div className="w-12 h-12 border-4 border-salmon/20 border-t-salmon rounded-full animate-spin"></div></div>;

  return (
    <HashRouter>
      <Layout currentUser={currentUser} users={users} onSwitchUser={handleSwitchUser} onSignup={handleSignup} onLogin={handleLogin}>
        <Routes>
          <Route path="/" element={<Dashboard user={currentUser} jobs={jobs} onSignup={handleSignup} />} />
          <Route path="/directory" element={<Directory users={users} jobs={jobs} currentUser={currentUser} />} />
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
          <Route path="/admin" element={currentUser?.role === 'ADMIN' ? <Admin users={users} tickets={tickets} jobs={jobs} verifyUser={handleVerifyUser} resolveTicket={handleResolveTicket} respondToTicket={handleRespondToTicket} adminUser={currentUser} /> : <Navigate to="/" replace />} />
          <Route path="/admin/jobs" element={currentUser?.role === 'ADMIN' ? <AdminJobs jobs={jobs} users={users} /> : <Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}