
import React, { useState } from 'react';
import { FinancialRecord, User } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface FinanceProps {
  currentUser: User;
  records: FinancialRecord[];
  addRecord: (record: FinancialRecord) => void;
}

export const Finance: React.FC<FinanceProps> = ({ currentUser, records, addRecord }) => {
  const [newExpense, setNewExpense] = useState({ description: '', amount: '', category: 'Material' });

  // Filter records for this user
  const userRecords = records.filter(r => r.tradespersonId === currentUser.id);

  // Calculate totals
  const totalIncome = userRecords.filter(r => r.type === 'INCOME').reduce((sum, r) => sum + r.amount, 0);
  const totalExpense = userRecords.filter(r => r.type === 'EXPENSE').reduce((sum, r) => sum + r.amount, 0);
  const netProfit = totalIncome - totalExpense;

  // Prepare chart data
  const chartData = [
    { name: 'Overview', Income: totalIncome, Expense: totalExpense }
  ];

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpense.amount || !newExpense.description) return;

    addRecord({
      id: `f${Date.now()}`,
      tradespersonId: currentUser.id,
      type: 'EXPENSE',
      amount: Number(newExpense.amount),
      category: newExpense.category,
      date: Date.now(),
      description: newExpense.description,
      receiptUrl: 'https://picsum.photos/200/300' // Simulated receipt upload
    });
    setNewExpense({ description: '', amount: '', category: 'Material' });
  };

  // Shared input class
  const inputClass = "w-full bg-stone-50 border border-stone-200 rounded-2xl p-3 shadow-sm focus:ring-2 focus:ring-brick-500 focus:border-transparent outline-none transition-all text-sm text-slate-800 placeholder-stone-400";

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-serif font-bold text-slate-900">Financial Performance</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded shadow-sm border border-stone-200">
          <p className="text-xs font-bold uppercase tracking-widest text-stone-400">Total Income</p>
          <p className="text-3xl font-bold text-emerald-600 font-serif mt-2">£{totalIncome.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded shadow-sm border border-stone-200">
          <p className="text-xs font-bold uppercase tracking-widest text-stone-400">Total Expenses</p>
          <p className="text-3xl font-bold text-rose-600 font-serif mt-2">£{totalExpense.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded shadow-sm border border-stone-200">
          <p className="text-xs font-bold uppercase tracking-widest text-stone-400">Net Profit</p>
          <p className={`text-3xl font-bold font-serif mt-2 ${netProfit >= 0 ? 'text-slate-900' : 'text-rose-500'}`}>£{netProfit.toFixed(2)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Add Expense Form */}
        <div className="bg-white p-8 rounded shadow-sm border border-stone-200">
          <h3 className="text-xl font-serif font-bold mb-6 text-slate-800">Log Expense</h3>
          <form onSubmit={handleAddExpense} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-stone-600 mb-1">Description</label>
              <input type="text" className={inputClass}
                value={newExpense.description} onChange={e => setNewExpense({...newExpense, description: e.target.value})} placeholder="e.g. Copper piping" />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-stone-600 mb-1">Amount (£)</label>
                <input type="number" onFocus={(e) => e.target.select()} className={inputClass}
                  value={newExpense.amount} onChange={e => setNewExpense({...newExpense, amount: e.target.value})} placeholder="0.00" />
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-600 mb-1">Category</label>
                <select className={inputClass}
                  value={newExpense.category} onChange={e => setNewExpense({...newExpense, category: e.target.value})}>
                  <option>Material</option>
                  <option>Tools</option>
                  <option>Travel</option>
                  <option>Subcontractor</option>
                </select>
              </div>
            </div>
            <div className="bg-stone-50 p-4 rounded border border-dashed border-stone-300 text-center text-sm text-stone-500 italic">
              📸 Upload Receipt Image (Simulated)
            </div>
            <button type="submit" className="w-full bg-brick-600 text-white px-6 py-3 rounded-2xl hover:bg-brick-700 font-bold uppercase tracking-wide transition-colors">Add Record</button>
          </form>
        </div>

        {/* Chart */}
        <div className="bg-white p-8 rounded shadow-sm border border-stone-200 h-96">
          <h3 className="text-xl font-serif font-bold mb-6 text-slate-800">Income vs Expense</h3>
          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e5e4" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `£${val}`} />
              <Tooltip cursor={{fill: '#f5f5f4'}} />
              <Legend />
              <Bar dataKey="Income" fill="#059669" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Expense" fill="#e11d48" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded shadow-sm border border-stone-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-stone-200 bg-stone-50 font-serif font-bold text-slate-800">Transaction Ledger</div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-stone-200">
            <thead className="bg-white">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-stone-400 uppercase tracking-widest">Date</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-stone-400 uppercase tracking-widest">Description</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-stone-400 uppercase tracking-widest">Type</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-stone-400 uppercase tracking-widest">Amount</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-stone-100">
              {userRecords.sort((a,b) => b.date - a.date).map((record) => (
                <tr key={record.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-stone-500 font-serif italic">{new Date(record.date).toLocaleDateString('en-GB')}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">{record.description}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-bold rounded uppercase tracking-wider ${record.type === 'INCOME' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
                      {record.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold text-slate-900">
                    £{record.amount.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
