import React, { useState } from "react";
import {
  PieChart as PieChartIcon,
  BarChart3,
} from "lucide-react";

import { MarketList } from "./MarketList";

export const MarketRegistry: React.FC = () => {
  const [viewMode, setViewMode] = useState<"LIST" | "ANALYTICS">("LIST");

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Market Registry</h2>
          <p className="text-slate-500 text-sm">
            Centralized registry of regional trade hubs.
          </p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setViewMode("LIST")}
            className={`px-4 py-2 text-sm font-medium rounded-md transition ${viewMode === "LIST" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`}
          >
            Registry
          </button>
          <button
            onClick={() => setViewMode("ANALYTICS")}
            className={`px-4 py-2 text-sm font-medium rounded-md transition ${viewMode === "ANALYTICS" ? "bg-white shadow-sm text-blue-600" : "text-slate-500"}`}
          >
            Analytics
          </button>
        </div>
      </div>

      {viewMode === "LIST" ? (
        <MarketList />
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
