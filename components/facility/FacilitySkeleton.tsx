import React from "react";

export const FacilitySkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, index) => (
      <div
        key={index}
        className="bg-white rounded-xl border p-6 shadow-sm animate-pulse"
      >
        <div className="h-5 w-3/4 rounded-full bg-slate-200 mb-3"></div>
        <div className="h-4 w-1/2 rounded-full bg-slate-200 mb-6"></div>
        <div className="space-y-3 text-sm text-slate-600">
          <div className="flex items-center justify-between gap-2">
            <div className="h-4 w-1/4 rounded-full bg-slate-200"></div>
            <div className="h-4 w-1/3 rounded-full bg-slate-200"></div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="h-4 w-1/4 rounded-full bg-slate-200"></div>
            <div className="h-4 w-1/3 rounded-full bg-slate-200"></div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="h-4 w-1/4 rounded-full bg-slate-200"></div>
            <div className="h-4 w-1/3 rounded-full bg-slate-200"></div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="h-4 w-1/4 rounded-full bg-slate-200"></div>
            <div className="h-4 w-1/3 rounded-full bg-slate-200"></div>
          </div>
        </div>
      </div>
    ))}
  </div>
);
