import React, { useState, useEffect } from 'react';
import { TicketPriority, TicketContext, UserRole } from '../types';
import { AlertCircle, Wrench, MessageSquare, Package, Bot, Paperclip, Send, Lock, Plus, Search, UserPlus, X, Shield, Loader2 } from 'lucide-react';
import { MASecurityPortal } from './onboarding/MASecurityPortal';
import { ApiService } from '../services/api';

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

  const currentUser = ApiService.auth.getCurrentUser();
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

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
        <div className="flex justify-between items-center mb-4">
             <h2 className="text-xl font-bold text-slate-800">Support & Tickets</h2>
             <button 
                onClick={() => setShowCreateModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2"
             >
                <Plus size={16} /> New Ticket
             </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex bg-slate-100 p-1 rounded-xl mb-6 w-fit border border-slate-200 shadow-inner">
            <button 
                onClick={() => setActiveTab('tickets')}
                className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'tickets' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                <MessageSquare size={16} /> Support Tickets
            </button>
            <button 
                onClick={() => setActiveTab('security')}
                className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'security' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                <Shield size={16} /> MA Security
            </button>
        </div>

        {activeTab === 'security' ? (
            <MASecurityPortal marketId={marketId} />
        ) : (
            <>
        {/* Search Bar */}
        <div className="mb-4 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
                type="text" 
                placeholder="Search tickets by ID, title, or description..."
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>

    <div className="flex flex-1 gap-6 overflow-hidden">
      {/* Ticket List */}
      <div className="w-1/3 flex flex-col gap-4 overflow-y-auto pr-2 pb-10">
        {filteredTickets.length === 0 ? (
             <div className="p-8 text-center bg-white rounded-xl border border-slate-200">
                <p className="text-slate-500">No tickets found{searchTerm ? ` matching "${searchTerm}"` : ''}.</p>
             </div>
        ) : (
            filteredTickets.map(ticket => (
            <div 
                key={ticket.id} 
                onClick={() => { setSelectedTicketId(ticket.id); setAiSummary(''); }}
                className={`p-4 rounded-xl border shadow-sm cursor-pointer transition-all ${
                (selectedTicket && selectedTicket.id === ticket.id)
                    ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-300' 
                    : 'bg-white border-slate-200 hover:shadow-md'
                }`}
            >
                <div className="flex justify-between items-start mb-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getPriorityColor(ticket.priority)}`}>
                    {ticket.priority}
                </span>
                <span className="text-xs text-slate-400">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                </div>
                <h4 className="font-semibold text-slate-800 mb-1 text-sm">{ticket.title}</h4>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                {getContextIcon(ticket.context)}
                <span>{ticket.context}</span>
                {ticket.status === 'ASSIGNED' && <span className="bg-slate-100 px-1 rounded text-[10px]">Assigned</span>}
                </div>
            </div>
            ))
        )}
      </div>

      {/* Detail / AI View */}
      <div className="w-2/3 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        {selectedTicket ? (
          <>
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <div className={`p-2 rounded-lg ${getPriorityColor(selectedTicket.priority)}`}>
                    {getContextIcon(selectedTicket.context)}
                 </div>
                 <div>
                    <h3 className="font-bold text-slate-800 text-lg leading-none">{selectedTicket.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">Ticket ID: {selectedTicket.id}</p>
                 </div>
              </div>
              
              <div className="flex gap-2">
                  {canManageTickets && selectedTicket.status === 'OPEN' && (
                      <div className="relative group">
                          <button className="flex items-center gap-2 text-blue-700 text-xs font-bold px-3 py-1.5 bg-blue-50 hover:bg-blue-100 rounded-full border border-blue-200 transition-colors">
                              <UserPlus size={14} /> Assign
                          </button>
                          {/* Assignment Dropdown */}
                          <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl hidden group-hover:block z-20 overflow-hidden">
                              <div className="px-4 py-2 text-[10px] font-bold uppercase text-slate-400 bg-slate-50">Staff List</div>
                              {MOCK_STAFF.map(staff => (
                                  <button 
                                    key={staff.id} 
                                    onClick={() => handleAssignTicket(staff.name)}
                                    className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 text-slate-700"
                                  >
                                      {staff.name} ({staff.role})
                                  </button>
                              ))}
                          </div>
                      </div>
                  )}
                  {canManageTickets && (
                    <button 
                        onClick={() => generateSummary(selectedTicket.description || selectedTicket.title)}
                        disabled={isLoadingSummary}
                        className="flex items-center gap-2 text-purple-700 text-xs font-bold px-3 py-1.5 bg-purple-50 hover:bg-purple-100 rounded-full border border-purple-200 transition-colors"
                    >
                        <Bot size={14} /> 
                        {isLoadingSummary ? 'Analyzing...' : 'Generate AI Summary'}
                    </button>
                  )}
              </div>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto">
               {/* AI Summary Section - Admin Only */}
               {(aiSummary && canManageTickets) && (
                 <div className="mb-6 bg-gradient-to-r from-purple-50 to-white p-4 rounded-lg border border-purple-100 animate-in fade-in slide-in-from-top-2">
                   <div className="flex items-center gap-2 mb-2 text-purple-700 font-medium text-sm">
                      <Bot size={16} />
                      <span>Gemini Insight</span>
                   </div>
                   <p className="text-sm text-slate-700 leading-relaxed italic">
                     "{aiSummary}"
                   </p>
                 </div>
               )}

               {/* Description */}
               <div className="mb-8">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Issue Description</h4>
                  <p className="text-slate-800 text-sm leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-100">
                    {selectedTicket.description || "No detailed description provided."}
                  </p>
                  {selectedTicket.attachmentUrl && (
                      <div className="mt-3 flex items-center gap-2 text-sm text-blue-600 bg-blue-50 p-2 rounded-lg w-fit border border-blue-100 cursor-pointer hover:bg-blue-100">
                          <Paperclip size={14} /> {selectedTicket.attachmentUrl}
                      </div>
                  )}
               </div>

               {/* Chat Thread Mock */}
               <div className="space-y-4">
                 <div className="flex gap-3">
                   <div className="w-8 h-8 rounded-full bg-slate-200 flex-shrink-0 flex items-center justify-center text-xs font-bold text-slate-600">
                       {selectedTicket.createdByRole ? selectedTicket.createdByRole[0] : 'U'}
                   </div>
                   <div className="bg-slate-100 p-3 rounded-lg rounded-tl-none text-sm text-slate-700 shadow-sm max-w-[80%]">
                     Reported the issue. Waiting for assignment.
                   </div>
                 </div>
                 {selectedTicket.assignedTo && (
                   <div className="flex gap-3 flex-row-reverse">
                     <div className="w-8 h-8 rounded-full bg-blue-100 flex-shrink-0 flex items-center justify-center text-xs font-bold text-blue-600">A</div>
                     <div className="bg-blue-600 text-white p-3 rounded-lg rounded-tr-none text-sm shadow-sm max-w-[80%]">
                       I'm on it. {selectedTicket.assignedTo} assigned.
                     </div>
                   </div>
                 )}
               </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50">
               {canManageTickets ? (
                <div className="flex gap-2">
                    <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">
                    <Paperclip size={20} />
                    </button>
                    <input 
                    type="text" 
                    placeholder="Type a reply or internal note..." 
                    className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <button className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                    <Send size={18} />
                    </button>
                </div>
               ) : (
                   <div className="flex items-center justify-center text-slate-500 text-xs gap-2">
                       <Lock size={12} /> Thread is read-only. Updates are managed by Admin.
                   </div>
               )}
            </div>
          </>
        ) : (
             <div className="flex flex-col items-center justify-center h-full text-slate-400">
                 <MessageSquare size={48} className="mb-4 opacity-20"/>
                 <p>Select a ticket to view details</p>
             </div>
        )}
      </div>
    </div>
    </>
    )}
    
    {/* Create Modal */}
    {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-slate-900">Create New Ticket</h3>
                    <button onClick={() => setShowCreateModal(false)}><X size={20} className="text-slate-400 hover:text-slate-600"/></button>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Title</label>
                        <input 
                            type="text" 
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            value={newTicket.title}
                            onChange={(e) => setNewTicket({...newTicket, title: e.target.value})}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Context</label>
                            <select 
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                                value={newTicket.context}
                                onChange={(e) => setNewTicket({...newTicket, context: e.target.value as TicketContext})}
                            >
                                {Object.values(TicketContext).map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Priority</label>
                            <select 
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                                value={newTicket.priority}
                                onChange={(e) => setNewTicket({...newTicket, priority: e.target.value as TicketPriority})}
                            >
                                {Object.values(TicketPriority).map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                        <textarea 
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-32 resize-none"
                            value={newTicket.description}
                            onChange={(e) => setNewTicket({...newTicket, description: e.target.value})}
                        ></textarea>
                    </div>
                    
                    {/* File Attachment Input */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Attachment</label>
                        <div className="flex items-center gap-2">
                            <label className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm text-slate-600 transition-colors border border-slate-200">
                                <Paperclip size={16} /> 
                                {newTicket.file ? 'Change File' : 'Attach File'}
                                <input 
                                    type="file" 
                                    className="hidden" 
                                    onChange={(e) => {
                                        if(e.target.files?.[0]) setNewTicket({...newTicket, file: e.target.files[0]});
                                    }}
                                />
                            </label>
                            {newTicket.file && <span className="text-xs text-blue-600 font-bold">{newTicket.file.name}</span>}
                        </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button onClick={() => setShowCreateModal(false)} className="flex-1 py-2 text-slate-500 hover:bg-slate-50 rounded-lg font-medium">Cancel</button>
                        <button onClick={handleCreateTicket} className="flex-1 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700">Submit Ticket</button>
                    </div>
                </div>
            </div>
        </div>
    )}
    </div>
  );
};