import React, { useState } from "react";
import { Search, RefreshCw } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useFacilityList } from "../../gateway/facility/useFacility";
import { FacilityListFilter } from "../../types/facility/request";
import { FacilityCard } from "./FacilityCard";
import { FacilitySkeleton } from "./FacilitySkeleton";
import { Facility } from "../../types/facility/dto";
import { FacilityDetailsCard } from "./FacilityDetails";

const STATUS_OPTIONS = ["", "ACTIVE", "INACTIVE", "VACANT", "OCCUPIED"];
const OCCUPATION_OPTIONS = ["", "OCCUPIED", "VACANT", "RESERVED"];
const FACILITY_TYPE_OPTIONS = [
  "",
  "FOOD",
  "RETAIL",
  "SERVICE",
  "GENERAL",
  "CLOTHING",
];

export const FacilitiesModule: React.FC = () => {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<FacilityListFilter>({
    page: 1,
    limit: 10,
  });
  const [activeFacilityId, setActiveFacilityId] = useState<string | undefined>(
    undefined,
  );

  const { data, isPending: loading, isError } = useFacilityList(filters);
  const facilities = data?.data || [];
  const pagination = data?.pagination;

  const onFilterChange = (key: keyof FacilityListFilter, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === "page" ? value : 1,
    }));
  };

  const refreshList = () => {
    queryClient.invalidateQueries({ queryKey: ["facilities", "list", filters] });
  };

  if (activeFacilityId) {
    return (
      <FacilityDetailsCard
        facilityId={activeFacilityId}
        onClose={() => setActiveFacilityId(undefined)}
      />
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-200 bg-slate-50">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <div>
            <h3 className="font-bold text-slate-900 text-lg">Shop & Facility Registry</h3>
            <p className="text-xs text-slate-500">
              Browse facilities and filter by status, type, and occupation.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={refreshList}
              className="p-2 text-slate-500 hover:bg-slate-200 rounded-lg transition-colors border border-slate-200 bg-white"
              title="Refresh"
            >
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"
              size={16}
            />
            <input
              type="text"
              placeholder="Search facilities..."
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
              value={filters.search || ""}
              onChange={(e) =>
                onFilterChange("search", e.target.value || undefined)
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 mt-4">
          <select
            className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
            value={filters.status || ""}
            onChange={(e) =>
              onFilterChange("status", e.target.value || undefined)
            }
          >
            <option value="">All Status</option>
            {STATUS_OPTIONS.filter(Boolean).map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
            value={filters.occupationStatus || ""}
            onChange={(e) =>
              onFilterChange("occupationStatus", e.target.value || undefined)
            }
          >
            <option value="">All Occupation</option>
            {OCCUPATION_OPTIONS.filter(Boolean).map((occupation) => (
              <option key={occupation} value={occupation}>
                {occupation}
              </option>
            ))}
          </select>

          <select
            className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
            value={filters.facilityType || ""}
            onChange={(e) =>
              onFilterChange("facilityType", e.target.value || undefined)
            }
          >
            <option value="">All Facility Types</option>
            {FACILITY_TYPE_OPTIONS.filter(Boolean).map((facilityType) => (
              <option key={facilityType} value={facilityType}>
                {facilityType}
              </option>
            ))}
          </select>

          <select
            className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
            value={filters.limit || 10}
            onChange={(e) => onFilterChange("limit", Number(e.target.value))}
          >
            <option value={10}>10 per page</option>
            <option value={20}>20 per page</option>
            <option value={50}>50 per page</option>
          </select>
        </div>
      </div>

      <div className="p-6">
        {isError ? (
          <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3">
            Failed to load facilities.
          </div>
        ) : loading ? (
          <FacilitySkeleton />
        ) : facilities.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-500">
            No facilities found for the selected filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {facilities.map((facility) => (
              <div key={facility.id} onClick={() => setActiveFacilityId(facility.id)}>
                <FacilityCard facility={facility} />
              </div>
            ))}
          </div>
        )}
      </div>

      {pagination && (
        <div className="border-t border-slate-200 bg-slate-50 p-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="text-sm text-slate-600">
            Showing page {pagination.page} of {pagination.totalPages} •{" "}
            {pagination.total} facilities found
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                onFilterChange("page", Math.max(1, (filters.page || 1) - 1))
              }
              disabled={pagination.page <= 1}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() =>
                onFilterChange(
                  "page",
                  Math.min(pagination.totalPages, (filters.page || 1) + 1),
                )
              }
              disabled={!pagination.hasNextPage}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
