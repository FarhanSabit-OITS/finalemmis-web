import React from "react";
import { Facility } from "../../types/facility/dto";

export const FacilityCard: React.FC<{ facility: Facility }> = ({ facility }) => (
  <div className="bg-white rounded-xl border p-6 shadow-sm hover:shadow-md transition-shadow group">
    <div className="flex justify-between items-start mb-4">
      <div>
        <h3 className="text-lg font-bold text-slate-900">{facility.facilityName}</h3>
        <p className="text-sm text-slate-500">{facility.uniqueCode}</p>
      </div>
      <span className="bg-slate-50 border px-2 py-0.5 rounded text-[10px] font-black uppercase text-slate-500">
        {facility.facilityType}
      </span>
    </div>

    <div className="space-y-3 text-sm text-slate-600">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-slate-800">Unit #</span>
        <span>{facility.unitNumber}</span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-slate-800">Market</span>
        <span>{facility.market?.name || facility.marketId}</span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-slate-800">Status</span>
        <span>{facility.status}</span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-slate-800">Occupation</span>
        <span>{facility.occupationStatus}</span>
      </div>
    </div>
  </div>
);
