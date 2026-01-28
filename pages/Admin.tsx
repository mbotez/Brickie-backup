import React from 'react';
import { User, SupportTicket, UserRole } from '../types';

interface AdminProps {
  users: User[];
  tickets: SupportTicket[];
  verifyUser: (userId: string) => void;
  resolveTicket: (ticketId: string) => void;
}

export const Admin: React.FC<AdminProps> = ({ users, tickets, verifyUser, resolveTicket }) => {
  const pendingUsers = users.filter(u => u.role === UserRole.TRADESPERSON && !u.isVerified);
  const openTickets = tickets.filter(t => t.status === 'OPEN');

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Admin Console</h1>

      {/* Verification Queue */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 bg-orange-50">
          <h2 className="text-lg font-semibold text-orange-900">Pending Verification Queue</h2>
        </div>
        {pendingUsers.length === 0 ? (
          <div className="p-6 text-gray-500">No pending verifications.</div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {pendingUsers.map(user => (
              <li key={user.id} className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <img src={user.avatarUrl} alt="" className="h-10 w-10 rounded-full" />
                  <div>
                    <p className="font-medium text-gray-900">{user.name}</p>
                    <p className="text-sm text-gray-500">{user.tradeType} • {user.location}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                   <button className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50">View Docs</button>
                   <button onClick={() => verifyUser(user.id)} className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700">Approve</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Support Tickets */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 bg-blue-50">
          <h2 className="text-lg font-semibold text-blue-900">Support Tickets & Disputes</h2>
        </div>
        {openTickets.length === 0 ? (
          <div className="p-6 text-gray-500">No open tickets. Great job!</div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {openTickets.map(ticket => (
              <li key={ticket.id} className="p-6">
                <div className="flex justify-between">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 uppercase">
                    {ticket.type}
                  </span>
                  <span className="text-xs text-gray-400">ID: {ticket.id}</span>
                </div>
                <h3 className="mt-2 text-md font-medium text-gray-900">{ticket.subject}</h3>
                <p className="mt-1 text-sm text-gray-500">{ticket.description}</p>
                <div className="mt-4 flex justify-end">
                   <button onClick={() => resolveTicket(ticket.id)} className="text-sm text-blue-600 hover:text-blue-800 font-medium">Mark Resolved &rarr;</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
