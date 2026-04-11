import React, { useState, useEffect } from 'react';
import { TicketPriority, TicketContext, UserRole } from '../types';
import { AlertCircle, Wrench, MessageSquare, Package, Bot, Paperclip, Send, Lock, Plus, Search, UserPlus, X, Shield, Loader2 } from 'lucide-react';
import { MASecurityPortal } from './onboarding/MASecurityPortal';
import { ApiService } from '../services/api';
import { useSocket } from './SocketProvider';

interface Ticket {
  id: string;
  ticketNumber: string;
  subject: string;
  description: string;
  priority: string;
  status: string;
  category: string;
  creatorId: string;
  assignedToId?: string;
  resolution?: string;
  createdAt: string;
  aiSummary?: string;
  creator?: {
    email: string;
    profile?: { firstName: string; lastName: string };
  };
}

interface TicketSystemProps {
  userRole?: UserRole;
  marketId?: string;
}

export const TicketSystem: React.FC<TicketSystemProps> = ({ userRole = UserRole.USER, marketId }) => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'tickets' | 'security'>('tickets');
  const [searchTerm, setSearchTerm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const { socket } = useSocket();
  const currentUser = ApiService.auth.getCurrentUser();

  useEffect(() => {
    if (!socket) return;
    
    // Listen for market-wide alerts (e.g. New Ticket created by another user)
    socket.on('market_broadcast', (data: any) => {
      if (data.title === 'New Support Ticket') {
        fetchTickets();
      }
    });

    return () => {
      socket.off('market_broadcast');
    };
  }, [socket]);
  const isSuperAdmin = userRole === UserRole.SUPER_ADMIN;
  const isMarketAdmin = userRole === UserRole.MARKET_ADMIN;
  const canManageTickets = isSuperAdmin || isMarketAdmin;

  const [newTicket, setNewTicket] = useState({
    subject: '',
    description: '',
    category: 'SUPPORT',
    priority: 'MEDIUM'
  });

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const filters: any = {};
      if (!canManageTickets) filters.userId = currentUser?.id;
      const response = await ApiService.support.getTickets(filters);
      setTickets(response.data.data);
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [userRole]);

  const handleCreateTicket = async () => {
    if (!newTicket.subject || !newTicket.description) return;
    setSubmitting(true);
    try {
      await ApiService.support.createTicket({
        ...newTicket,
        creatorId: currentUser?.id
      });
      setShowCreateModal(false);
      setNewTicket({ subject: '', description: '', category: 'SUPPORT', priority: 'MEDIUM' });
      fetchTickets();
    } catch (error) {
      console.error('Failed to create ticket:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (status: string) => {
    if (!selectedTicketId) return;
    try {
      await ApiService.support.updateTicket(selectedTicketId, { status });
      fetchTickets();
    } catch (error) {
      console.error('Failed to update ticket:', error);
    }
  };

  const handleSummarize = async () => {
    if (!selectedTicketId) return;
    setIsSummarizing(true);
    try {
      // Send the request to backend AI service
      await ApiService.support.summarizeTicket(selectedTicketId);
      // Refresh tickets to show the text
      await fetchTickets();
    } catch (error) {
       console.error('Failed to summarize ticket:', error);
    } finally {
      setIsSummarizing(false);
    }
  };

  const selectedTicket = tickets.find(t => t.id === selectedTicketId);

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'CRITICAL': return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'HIGH': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'MEDIUM': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  if (loading && tickets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-400">
        <Loader2 className="animate-spin mb-4" size={32} />
        <p>Loading helpdesk records...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
        <div className="flex justify-between items-center mb-6">
             <div>
               <h2 className="text-2xl font-bold text-slate-900">Support & Helpdesk</h2>
               <p className="text-slate-500 text-sm">Manage issues, complaints, and service requests</p>
             </div>
             <button 
                onClick={() => setShowCreateModal(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 shadow-sm transition-all"
             >
                <Plus size={18} /> New Ticket
             </button>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl mb-6 w-fit border border-slate-200">
            <button 
                onClick={() => setActiveTab('tickets')}
                className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'tickets' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                <MessageSquare size={16} /> Open Tickets
            </button>
            <button 
                onClick={() => setActiveTab('security')}
                className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'security' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                <Shield size={16} /> Security Portal
            </button>
        </div>

        {activeTab === 'security' ? (
            <MASecurityPortal marketId={marketId} />
        ) : (
            <div className="flex flex-1 gap-6 overflow-hidden">
                <div className="w-1/3 flex flex-col gap-3 overflow-y-auto pr-2 pb-10">
                    {tickets.map(ticket => (
                        <div 
                            key={ticket.id} 
                            onClick={() => setSelectedTicketId(ticket.id)}
                            className={`p-4 rounded-xl border cursor-pointer transition-all ${
                                selectedTicketId === ticket.id ? 'bg-indigo-50 border-indigo-200 ring-1 ring-indigo-200' : 'bg-white border-slate-200 hover:border-indigo-100 hover:shadow-sm'
                            }`}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getPriorityColor(ticket.priority)}`}>
                                    {ticket.priority}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                            </div>
                            <h4 className="font-bold text-slate-800 mb-1 text-sm line-clamp-1">{ticket.subject}</h4>
                            <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium uppercase tracking-tight">
                                <span className="bg-slate-100 px-1.5 py-0.5 rounded">{ticket.status}</span>
                                <span>• {ticket.category}</span>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="w-2/3 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                    {selectedTicket ? (
                        <>
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                <div>
                                    <h3 className="font-bold text-slate-900 text-lg">{selectedTicket.subject}</h3>
                                    <p className="text-[10px] text-slate-500 font-mono mt-1">Ref: {selectedTicket.ticketNumber}</p>
                                </div>
                                {canManageTickets && selectedTicket.status !== 'RESOLVED' && (
                                  <button 
                                    onClick={() => handleUpdateStatus('RESOLVED')}
                                    className="bg-emerald-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-emerald-700"
                                  >
                                    Mark Resolved
                                  </button>
                                )}
                            </div>
                            <div className="p-8 flex-1 overflow-y-auto">
                                <div className="mb-8">
                                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Incident Detail</h4>
                                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-sm text-slate-700 leading-relaxed">
                                        {selectedTicket.description}
                                    </div>
                                </div>
                                {canManageTickets && (
                                  <div className="mb-8">
                                    <div className="flex justify-between items-center mb-3">
                                        <h4 className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                            <Bot size={14} className="text-indigo-500"/> AI Summary
                                        </h4>
                                        {!selectedTicket.aiSummary && (
                                            <button 
                                                onClick={handleSummarize}
                                                disabled={isSummarizing}
                                                className="text-[10px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded flex items-center gap-1 transition-colors disabled:opacity-50"
                                            >
                                                {isSummarizing ? <Loader2 size={12} className="animate-spin" /> : <Bot size={12} />}
                                                Generate Summary
                                            </button>
                                        )}
                                    </div>
                                    {selectedTicket.aiSummary ? (
                                        <div className="bg-indigo-50/50 p-5 rounded-2xl border border-indigo-100 text-sm font-medium text-indigo-900 leading-relaxed shadow-inner">
                                            {selectedTicket.aiSummary}
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center p-6 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50 text-slate-400 text-xs text-center">
                                            <Bot size={24} className="mb-2 opacity-50" />
                                            <span>No AI summary generated for this ticket yet.</span>
                                        </div>
                                    )}
                                  </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-slate-300">
                            <MessageSquare size={64} className="mb-4 opacity-10" />
                            <p className="text-sm font-medium">Select a ticket from the left to view details</p>
                        </div>
                    )}
                </div>
            </div>
        )}

        {showCreateModal && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-lg animate-in zoom-in-95 duration-200">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-slate-900">New Support Ticket</h3>
                        <button onClick={() => setShowCreateModal(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={20}/></button>
                    </div>
                    <div className="space-y-5">
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 ml-1">Subject</label>
                            <input 
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={newTicket.subject}
                                onChange={(e) => setNewTicket({...newTicket, subject: e.target.value})}
                                placeholder="Brief summary of the issue"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 ml-1">Priority</label>
                                <select 
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                                    value={newTicket.priority}
                                    onChange={(e) => setNewTicket({...newTicket, priority: e.target.value})}
                                >
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                    <option value="CRITICAL">Critical</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 ml-1">Description</label>
                            <textarea 
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl h-32 resize-none outline-none"
                                value={newTicket.description}
                                onChange={(e) => setNewTicket({...newTicket, description: e.target.value})}
                                placeholder="Provide as much detail as possible..."
                            ></textarea>
                        </div>
                        <button 
                            onClick={handleCreateTicket}
                            disabled={submitting}
                            className="w-full py-3.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-all flex items-center justify-center gap-2"
                        >
                            {submitting ? <Loader2 className="animate-spin" size={20}/> : 'Submit Support Ticket'}
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};