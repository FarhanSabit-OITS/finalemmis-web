import { ApiService } from '../services/api';
import { Requisition, Bid, UserProfile } from '../types';
import { Truck, Plus, Calendar, Clock, CheckCircle2, XCircle, Search, DollarSign, Bot, Check, X, Loader2 } from 'lucide-react';

export const SupplyRequisitions: React.FC = () => {
  const [requisitions, setRequisitions] = useState<Requisition[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedReqForBids, setSelectedReqForBids] = useState<Requisition | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  
  const [newReq, setNewReq] = useState({
     itemName: '',
     quantity: '',
     unit: 'Kg',
     deadline: ''
  });

  React.useEffect(() => {
    const freshUser = ApiService.auth.getCurrentUser();
    setUser(freshUser);
    fetchRequisitions();
  }, []);

  const fetchRequisitions = async () => {
    try {
      setLoading(true);
      const response = await ApiService.requisitions.getOpen(); // In real app, might want getMine
      if (response.data.success) {
        setRequisitions(response.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch requisitions:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBids = async (reqId: string) => {
    try {
      const response = await ApiService.requisitions.getById(reqId);
      if (response.data.success) {
        setBids(response.data.data.bids || []);
      }
    } catch (error) {
      console.error("Failed to fetch bids:", error);
    }
  };

  React.useEffect(() => {
    if (selectedReqForBids) {
      fetchBids(selectedReqForBids.id);
    }
  }, [selectedReqForBids]);

  const handleCreate = async () => {
    const response = await ApiService.requisitions.placeBid(
        'new', // Special identifier or dedicated 'create' endpoint
        {
          items: [{ name: newReq.itemName, qty: parseInt(newReq.quantity), unit: newReq.unit }],
          deadline: newReq.deadline,
          marketId: user?.marketId || 'default'
        }
    );

    if (response.data.success) {
      fetchRequisitions();
      setShowCreateModal(false);
      setNewReq({ itemName: '', quantity: '', unit: 'Kg', deadline: '' });
      alert("Requisition broadcasted to supplier network!");
    }
  };

  const handleAcceptBid = async (bidId: string) => {
      if(!confirm("Proceed with bid acceptance? This will generate a Purchase Order with 18% VAT and notify the supplier.")) return;
      
      try {
        const response = await ApiService.requisitions.acceptBid(selectedReqForBids!.id, { 
          bidId,
          paymentTerms: 'NET30', // Default
          expectedDate: new Date(Date.now() + 86400000 * 3).toISOString() // 3 days lead time
        });

        if (response.data.success) {
          alert(`PO Generated: ${response.data.data.poNumber}. Settlement amount includes 18% VAT.`);
          fetchRequisitions();
          setSelectedReqForBids(null);
        }
      } catch (error) {
        console.error("Bid acceptance failed:", error);
        alert("Failed to process bid. Transaction rolled back.");
      }
  };

  const getBidsForReq = (reqId: string) => bids.filter(b => b.requisitionId === reqId);

  return (
    <div className="space-y-6">
       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Supply Requisitions</h2>
          <p className="text-slate-500 text-sm">Request stock from the supplier network.</p>
        </div>
        <button 
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold flex items-center gap-2 shadow-sm"
        >
            <Plus size={18} /> New Request
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
          <p className="text-slate-500 font-medium">Synchronizing with Supplier Network...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           {requisitions.map(req => (
             <div key={req.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                 <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
                            <Truck size={24} />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 text-sm">Order #{req.id}</h3>
                            <span className="text-xs text-slate-500 flex items-center gap-1">
                                <Calendar size={12} /> {new Date(req.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-bold border ${
                        req.status === 'OPEN' ? 'bg-green-50 text-green-700 border-green-200' :
                        req.status === 'BIDDING' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        'bg-slate-50 text-slate-700 border-slate-200'
                    }`}>
                        {req.status}
                    </span>
                 </div>

                 <div className="space-y-2 mb-4">
                     {req.items.map((item, i) => (
                         <div key={i} className="flex justify-between text-sm border-b border-slate-50 pb-2 last:border-0">
                             <span className="text-slate-700">{item.name}</span>
                             <span className="font-bold text-slate-900">{item.qty} {item.unit}</span>
                         </div>
                     ))}
                 </div>

                 <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
                    <div className="flex items-center gap-1">
                        <Clock size={14} />
                        Deadline: <span className="font-medium text-slate-700">{new Date(req.deadline).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-slate-400">{getBidsForReq(req.id).length} Bids Received</span>
                        <button 
                            onClick={() => setSelectedReqForBids(req)}
                            className="text-blue-600 font-bold cursor-pointer hover:underline flex items-center gap-1"
                        >
                            View Bids &rarr;
                        </button>
                    </div>
                 </div>
             </div>
           ))}
        </div>
      )}

      {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md animate-in fade-in zoom-in-95">
                  <h3 className="text-lg font-bold text-slate-900 mb-4">Create Stock Request</h3>
                  <div className="space-y-4">
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Item Needed</label>
                          <input 
                            type="text" 
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="e.g. Fresh Tomatoes"
                            value={newReq.itemName}
                            onChange={e => setNewReq({...newReq, itemName: e.target.value})}
                          />
                      </div>
                      <div className="flex gap-4">
                          <div className="flex-1">
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Quantity</label>
                            <input 
                                type="number" 
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="50"
                                value={newReq.quantity}
                                onChange={e => setNewReq({...newReq, quantity: e.target.value})}
                            />
                          </div>
                          <div className="w-1/3">
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Unit</label>
                            <select 
                                className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-white outline-none"
                                value={newReq.unit}
                                onChange={e => setNewReq({...newReq, unit: e.target.value})}
                            >
                                <option>Pcs</option>
                                <option>Kg</option>
                                <option>Crates</option>
                                <option>Sacks</option>
                            </select>
                          </div>
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Deadline</label>
                          <input 
                            type="date" 
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            value={newReq.deadline}
                            onChange={e => setNewReq({...newReq, deadline: e.target.value})}
                          />
                      </div>
                      <div className="flex gap-3 pt-4">
                          <button onClick={() => setShowCreateModal(false)} className="flex-1 py-2 text-slate-500 hover:bg-slate-50 rounded-lg font-medium">Cancel</button>
                          <button onClick={handleCreate} className="flex-1 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700">Submit Request</button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Bid Review Modal */}
      {selectedReqForBids && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                      <div>
                          <h3 className="text-lg font-bold text-slate-900">Bid Analysis</h3>
                          <p className="text-xs text-slate-500">Requisition #{selectedReqForBids.id} • {selectedReqForBids.items[0].name}</p>
                      </div>
                      <button onClick={() => setSelectedReqForBids(null)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                  </div>
                  
                  <div className="p-6 overflow-y-auto space-y-4">
                      {getBidsForReq(selectedReqForBids.id).length === 0 ? (
                          <div className="text-center py-10 text-slate-400">
                              <Search size={48} className="mx-auto mb-2 opacity-20" />
                              <p>No bids received yet.</p>
                          </div>
                      ) : (
                          getBidsForReq(selectedReqForBids.id).map(bid => (
                              <div key={bid.id} className="border border-slate-200 rounded-xl p-4 hover:border-blue-300 hover:shadow-md transition-all">
                                  <div className="flex justify-between items-start mb-3">
                                      <div>
                                          <h4 className="font-bold text-slate-800 text-lg">{bid.supplierName}</h4>
                                          <div className="flex items-center gap-2 mt-1">
                                              <span className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">Delivers: {bid.deliveryDate}</span>
                                              <div className="flex items-center gap-1 text-xs font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded border border-purple-100">
                                                  <Bot size={12} /> {bid.aiTrustScore}% Match
                                              </div>
                                          </div>
                                      </div>
                                      <div className="text-right">
                                          <div className="text-2xl font-black text-slate-900">{bid.amount.toLocaleString()} <span className="text-sm font-normal text-slate-500">UGX</span></div>
                                          <div className={`text-[10px] font-bold uppercase tracking-widest ${bid.status === 'ACCEPTED' ? 'text-green-600' : 'text-slate-400'}`}>
                                              {bid.status}
                                          </div>
                                      </div>
                                  </div>
                                  
                                  {bid.status === 'PENDING' && selectedReqForBids.status !== 'FULFILLED' && (
                                      <div className="flex justify-end gap-3 pt-3 border-t border-slate-50 mt-3">
                                          <button className="px-4 py-2 text-slate-500 text-xs font-bold hover:bg-slate-50 rounded-lg">View Profile</button>
                                          <button 
                                              onClick={() => handleAcceptBid(bid.id)}
                                              className="px-4 py-2 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700 flex items-center gap-2 shadow-sm"
                                          >
                                              <CheckCircle2 size={14} /> Accept Offer
                                          </button>
                                      </div>
                                  )}
                              </div>
                          ))
                      )}
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};