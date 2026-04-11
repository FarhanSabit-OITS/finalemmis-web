import React, { useState } from "react";
import {
  PieChart as PieChartIcon,
  BarChart3,
  UserPlus,
  Map
} from "lucide-react";

import { MarketList } from "./MarketList";
import { AdminInvitationModal } from "../onboarding/AdminInvitationModal";
import { MarketDetailsPage } from "./MarketDetailsPage";
import { MarketForm } from "./MarketForm";
import { UserProfile, UserRole } from "../types";
import { getAvailableCities } from "../../common/marketRegistry";

export const MarketRegistry: React.FC<{ user: UserProfile }> = ({ user }) => {
  const [viewMode, setViewMode] = useState<"LIST" | "ANALYTICS" | "DETAILS">("LIST");
  const [selectedMarketId, setSelectedMarketId] = useState<string | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showMarketForm, setShowMarketForm] = useState(false);
  const [editingMarket, setEditingMarket] = useState<any>(null);

  const isSuperAdmin = user.role === UserRole.SUPER_ADMIN;

  const handleSaveMarket = (data: any) => {
    console.log("Saving Market:", data);
    // Add API logic
    setShowMarketForm(false);
    setEditingMarket(null);
  };

  const handleInvite = (data: any) => {
    console.log("Inviting admin:", data);
    setShowInviteModal(false);
    alert(`Invitation sent to ${data.email}. Account will remain in PROVISIONAL state until MA Handshake.`);
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {isSuperAdmin ? "Market Registry" : "My Market Hub"}
          </h2>
          <p className="text-slate-500 text-sm">
            {isSuperAdmin ? "Centralized registry of regional trade hubs." : "Management dashboard for your assigned trade hub."}
          </p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setViewMode("LIST")}
            className={`px-4 py-2 text-sm font-medium rounded-md transition ${viewMode === "LIST" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`}
          >
            {isSuperAdmin ? "Registry" : "Hub Info"}
          </button>
          <button
            onClick={() => setViewMode("ANALYTICS")}
            className={`px-4 py-2 text-sm font-medium rounded-md transition ${viewMode === "ANALYTICS" ? "bg-white shadow-sm text-blue-600" : "text-slate-500"}`}
          >
            Analytics
          </button>
        </div>
        
        {isSuperAdmin && (
          <div className="flex gap-3">
            <button
               onClick={() => { setEditingMarket(null); setShowMarketForm(true); }}
               className="flex items-center gap-2 px-6 py-2 bg-white border-2 border-slate-100 hover:bg-slate-50 text-slate-600 rounded-xl text-sm font-black transition-all active:scale-95"
            >
               <Map size={18} />
               Add New Market
            </button>
            <button
              onClick={() => setShowInviteModal(true)}
              className="flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-black shadow-lg shadow-indigo-100 transition-all active:scale-95"
            >
              <UserPlus size={18} />
              Invite Market Master
            </button>
          </div>
        )}
      </div>

      {showInviteModal && (
        <AdminInvitationModal 
            onClose={() => setShowInviteModal(false)}
            onInvite={handleInvite}
        />
      )}

      {showMarketForm && (
        <MarketForm 
          cities={getAvailableCities()}
          initialData={editingMarket}
          onSave={handleSaveMarket}
          onCancel={() => { setShowMarketForm(false); setEditingMarket(null); }}
        />
      )}

      {viewMode === "DETAILS" && selectedMarketId ? (
        <MarketDetailsPage 
          marketId={selectedMarketId} 
          currentUser={user}
          onBack={() => { setViewMode("LIST"); setSelectedMarketId(null); }} 
        />
      ) : viewMode === "LIST" ? (
        <MarketList 
          onMarketClick={(id) => { setSelectedMarketId(id); setViewMode("DETAILS"); }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-64 flex flex-col items-center justify-center text-slate-400">
            <PieChartIcon size={40} className="mb-2 opacity-20" />
            <p>Ownership Distribution Analytics</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-64 flex flex-col items-center justify-center text-slate-400">
            <BarChart3 size={40} className="mb-2 opacity-20" />
            <p>Market Type Saturation</p>
          </div>
        </div>
      )}
    </div>
  );
};
