import React, { useState } from 'react';
import { 
  MessageSquare, Send, AlertCircle, CheckCircle2, 
  HelpCircle, Shield, CreditCard, Building2, Wrench,
  Clock, ArrowRight
} from 'lucide-react';
import { Card } from './ui/Card';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { ApiService } from '../services/api';
import { TicketPriority, TicketContext } from '../types';

export const ContactAdminForm: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [ticket, setTicket] = useState({
    subject: '',
    category: TicketContext.SUPPORT,
    priority: TicketPriority.MEDIUM,
    description: ''
  });

  const currentUser = ApiService.auth.getCurrentUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticket.subject || !ticket.description) return;

    setLoading(true);
    setError(null);
    
    try {
      await ApiService.support.createTicket({
        ...ticket,
        creatorId: currentUser?.id,
        marketId: currentUser?.marketId
      });
      setSuccess(true);
      // Success state is persistent for 1 week as per registry policy hint in UI
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit feedback. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { value: TicketContext.SUPPORT, label: 'General Support', icon: HelpCircle },
    { value: 'BILLING', label: 'Billing & Payments', icon: CreditCard },
    { value: 'FACILITY', label: 'Facility & Stalls', icon: Building2 },
    { value: 'SECURITY', label: 'Security & Gate', icon: Shield },
    { value: 'TECHNICAL', label: 'Technical Issue', icon: Wrench },
  ];

  if (success) {
    return (
      <div className="max-w-2xl mx-auto py-12 animate-in zoom-in-95 duration-500">
        <Card className="rounded-[40px] border-none shadow-2xl p-12 text-center bg-white overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500"></div>
          <div className="relative z-10">
            <div className="w-24 h-24 bg-emerald-50 rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-inner ring-8 ring-emerald-50/50">
              <CheckCircle2 size={48} className="text-emerald-500 animate-bounce-subtle" />
            </div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-4 uppercase">Message Transmitted</h2>
            <p className="text-slate-500 text-lg font-medium leading-relaxed mb-10 max-w-sm mx-auto">
              Your feedback has been logged in the secure MMIS Support Ledger.
            </p>
            
            <div className="bg-slate-50 rounded-3xl p-6 mb-10 flex items-center gap-4 border border-slate-100">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-slate-400">
                 <Clock size={20} />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Retention Policy</p>
                <p className="text-sm font-bold text-slate-700 underline decoration-indigo-300">This record will remain active for 7 days</p>
              </div>
            </div>

            <Button onClick={() => setSuccess(false)} className="w-full py-6 font-black uppercase tracking-widest text-sm shadow-xl shadow-indigo-100 bg-indigo-600">
              Submit Another Request <ArrowRight size={18} className="ml-2" />
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="mb-10 flex items-center gap-6">
        <div className="w-20 h-20 bg-slate-900 text-white rounded-3xl flex items-center justify-center shadow-2xl rotate-3">
          <MessageSquare size={36} />
        </div>
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase mb-1">Support Command Centre</h1>
          <p className="text-slate-500 font-bold text-lg flex items-center gap-2 italic">
            Direct feedback loop to Market Administration & Management.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Card className="p-8 rounded-[32px] border-none shadow-xl bg-white/80 backdrop-blur-xl">
              <div className="space-y-6">
                <div>
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 block">Topic / Subject</label>
                   <Input 
                      placeholder="e.g. Broken water pipe in Section B..."
                      value={ticket.subject}
                      onChange={(e: any) => setTicket({...ticket, subject: e.target.value})}
                      required
                      className="text-lg font-bold placeholder:font-normal"
                   />
                </div>
                
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 block">Detailed Description</label>
                  <textarea 
                    className="w-full border-2 border-slate-100 rounded-2xl p-6 text-slate-900 focus:border-indigo-500 outline-none transition-all min-h-[180px] font-medium placeholder:text-slate-300 text-lg shadow-inner bg-slate-50/50"
                    placeholder="Provide as much detail as possible to help administrators understand the issue..."
                    value={ticket.description}
                    onChange={(e) => setTicket({...ticket, description: e.target.value})}
                    required
                  />
                </div>
              </div>
            </Card>

            <div className="flex gap-4">
               <div className="flex-1 bg-amber-50 rounded-3xl p-6 border border-amber-100 flex items-center gap-4">
                  <AlertCircle className="text-amber-500" size={24} />
                  <p className="text-[11px] font-bold text-amber-800 leading-snug uppercase">
                    Requests are prioritized by severity. Critical issues are flagged instantly to security staff.
                  </p>
               </div>
               <Button 
                 type="submit" 
                 disabled={loading}
                 className="h-auto px-10 rounded-[32px] bg-indigo-600 hover:bg-indigo-700 shadow-2xl shadow-indigo-200 font-black uppercase tracking-widest group"
               >
                 {loading ? 'Transmitting...' : (
                   <span className="flex items-center gap-3">
                     Transmit <Send size={20} className="group-hover:translate-x-1 transition-transform" />
                   </span>
                 )}
               </Button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2 block italic">Categorization</label>
              <div className="grid grid-cols-1 gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setTicket({...ticket, category: cat.value as any})}
                    className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all font-bold text-sm ${
                      ticket.category === cat.value 
                      ? 'bg-slate-900 border-slate-900 text-white shadow-xl scale-[1.02]' 
                      : 'bg-white border-slate-50 text-slate-500 hover:border-slate-200'
                    }`}
                  >
                    <cat.icon size={20} className={ticket.category === cat.value ? 'text-indigo-400' : 'text-slate-400'} />
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-100">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2 block italic">Priority Level</label>
              <div className="flex flex-col gap-2">
                 {[TicketPriority.LOW, TicketPriority.MEDIUM, TicketPriority.HIGH, TicketPriority.CRITICAL].map(p => (
                   <button
                     key={p}
                     type="button"
                     onClick={() => setTicket({...ticket, priority: p})}
                     className={`px-4 py-3 rounded-xl border-2 text-[10px] font-black uppercase tracking-widest transition-all ${
                       ticket.priority === p 
                       ? 'bg-red-50 border-red-200 text-red-600 shadow-sm' 
                       : 'bg-white border-slate-50 text-slate-400 hover:border-slate-100'
                     }`}
                   >
                     {p}
                   </button>
                 ))}
              </div>
            </div>
          </div>
        </div>
      </form>
      
      {error && (
        <div className="mt-8 p-4 bg-red-50 text-red-600 rounded-2xl flex items-center gap-3 border border-red-100 font-bold text-sm animate-in shake-2">
           <AlertCircle size={20} />
           {error}
        </div>
      )}
    </div>
  );
};
