import React, { useState } from "react";
import { CITIES } from "../../constants";
import {
  MapPin,
  Building2,
  Calendar,
  LayoutGrid,
  Loader2,
} from "lucide-react";

import { useMarketList } from "../../gateway/market/useMarket";
import {
  MARKET_TYPES,
  OWNERSHIP_TYPES,
  getCityName,
} from "../../common/marketRegistry";

interface MarketListProps {
  onMarketClick?: (id: string) => void;
}

export const MarketList: React.FC<MarketListProps> = ({ onMarketClick }) => {
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [ownershipFilter, setOwnershipFilter] = useState("ALL");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });

  const { data, isPending: isLoading, isError } = useMarketList();

  const markets = data?.markets || [];
  const error = isError ? "Failed to load markets" : null;

  return (
    <>
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-500 uppercase">
            Market Type
          </label>
          <select
            className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-50 outline-none"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            {MARKET_TYPES.map((type) => (
              <option key={type} value={type}>
                {type === "ALL" ? "All Types" : type}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-500 uppercase">
            Ownership Model
          </label>
          <select
            className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-50 outline-none"
            value={ownershipFilter}
            onChange={(e) => setOwnershipFilter(e.target.value)}
          >
            {OWNERSHIP_TYPES.map((ownership) => (
              <option key={ownership} value={ownership}>
                {ownership === "ALL" ? "All Ownership" : ownership}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1 md:col-span-2">
          <label className="text-[10px] font-bold text-slate-500 uppercase">
            Establishment Date Range
          </label>
          <div className="flex gap-2">
            <input
              type="date"
              className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-50 outline-none"
              value={dateRange.start}
              onChange={(e) =>
                setDateRange({ ...dateRange, start: e.target.value })
              }
            />
            <input
              type="date"
              className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-50 outline-none"
              value={dateRange.end}
              onChange={(e) =>
                setDateRange({ ...dateRange, end: e.target.value })
              }
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 mb-4">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-blue-600" size={32} />
          <span className="ml-3 text-slate-600">Loading markets...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {markets.map((market) => (
            <div
              key={market.id}
              onClick={() => onMarketClick && onMarketClick(market.id)}
              className="cursor-pointer bg-white rounded-xl border p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group hover:border-blue-400"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                  <Building2 size={24} />
                </div>
                <span className="bg-slate-50 border px-2 py-0.5 rounded text-[10px] font-black uppercase text-slate-500">
                  {market.marketType}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">
                {market.name}
              </h3>
              <div className="space-y-2 mt-4">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <MapPin size={16} className="text-slate-400" />
                  {getCityName(market.cityId, CITIES)}
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <LayoutGrid size={16} className="text-slate-400" />
                  {market.status}
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Calendar size={16} className="text-slate-400" />
                  {market.establishmentDate
                    ? new Date(market.establishmentDate).toLocaleDateString()
                    : "Unknown"}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};
