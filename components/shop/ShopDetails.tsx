import React, { ReactNode } from "react";
import {
  Store,
  MapPin,
  Zap,
  Droplets,
  ShieldCheck,
  CreditCard,
  User as UserIcon,
  Calendar,
  Briefcase,
  ThermometerSnowflake,
  Wifi,
  Package,
  ArrowLeft,
  LucideIcon,
} from "lucide-react";
import { useShopDetail } from "../../gateway/shop/useShop";
import { format } from "date-fns";

interface ShopDetailsProps {
  shopId: string;
  onClose: () => void;
}

export const ShopDetailsCard: React.FC<ShopDetailsProps> = ({
  shopId,
  onClose,
}) => {
  const { data, isPending: loading, isError } = useShopDetail(shopId);

  if (loading)
    return (
      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <ShopSkeleton />
      </div>
    );
  if (isError) return <div>Error loading shop details.</div>;

  const shop = data.data;
  const { member, market } = shop;

  return (
    <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header Section */}
      <div className="bg-slate-900 px-8 py-6 text-white">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <button
                className="size-10 border border-white-500 rounded-md grid place-items-center"
                onClick={onClose}
              >
                <ArrowLeft size={20} />
              </button>

              <Store className="w-8 h-8 text-blue-400" />
              <h1 className="text-2xl font-bold">
                {shop.displayName || shop.shopName}
              </h1>
            </div>
            <p className="text-slate-400 mt-1 flex items-center">
              <MapPin className="w-4 h-4 mr-1" /> {market.name} •{" "}
              {shop.shopNumber} ({shop.uniqueCode})
            </p>
          </div>
          <div className="flex gap-2">
            <StatusBadge status={shop.status} text={shop.status} />
            <StatusBadge
              status={shop.occupationStatus}
              text={shop.occupationStatus}
            />
          </div>
        </div>
      </div>

      <div className="p-8 space-y-8">
        {/* Section 1: Core Details */}
        <section>
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <Store className="w-5 h-5 mr-2 text-blue-600" /> General Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <InfoItem label="Shop Type" value={shop.shopType} />
            <InfoItem label="Sub Type" value={shop.subType} />
            <InfoItem
              label="Category Tags"
              value={shop.categoryTags.join(", ")}
            />
            <InfoItem
              label="Last Renovation"
              value={shop.lastRenovation}
              icon={Calendar}
            />
          </div>
        </section>

        {/* Section 2: Amenities & Utilities */}
        <section>
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <Zap className="w-5 h-5 mr-2 text-yellow-500" /> Utilities &
            Features
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-6">
            <Amenity
              active={shop.hasElectricity}
              label="Electricity"
              icon={Zap}
            />
            <Amenity
              active={shop.hasWaterSupply}
              label="Water"
              icon={Droplets}
            />
            <Amenity
              active={shop.hasAirConditioning}
              label="AC"
              icon={ThermometerSnowflake}
            />
            <Amenity
              active={shop.internetConnection}
              label="Internet"
              icon={Wifi}
            />
            <Amenity active={shop.hasStorage} label="Storage" icon={Package} />
          </div>
          {(shop.electricityMeterNumber || shop.waterMeterNumber) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {shop.electricityMeterNumber && (
                <InfoItem
                  label="Electricity Meter #"
                  value={shop.electricityMeterNumber}
                  icon={Zap}
                />
              )}
              {shop.waterMeterNumber && (
                <InfoItem
                  label="Water Meter #"
                  value={shop.waterMeterNumber}
                  icon={Droplets}
                />
              )}
            </div>
          )}
        </section>

        {/* Section 3: Lease & Financials */}
        <section className="bg-blue-50/50 p-6 rounded-xl border border-blue-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <CreditCard className="w-5 h-5 mr-2 text-blue-600" /> Financials &
            Contract
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-xs font-bold text-blue-600 uppercase">
                Monthly Rent
              </p>
              <p className="text-xl font-bold text-gray-900 mt-1">
                {shop.monthlyRent ? `$${shop.monthlyRent}` : "Negotiable"}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-blue-600 uppercase">
                Security Deposit
              </p>
              <p className="text-xl font-bold text-gray-900 mt-1">
                {shop.securityDeposit ? `$${shop.securityDeposit}` : "-"}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-blue-600 uppercase">
                Payment Schedule
              </p>
              <p className="text-sm font-medium text-gray-700 mt-1">
                Day {shop.paymentDay} of Month
              </p>
              <p className="text-xs text-gray-500">
                {shop.gracePeriodDays} days grace period
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-blue-600 uppercase">
                Contract Period
              </p>
              <p className="text-sm font-medium text-gray-700 mt-1">
                {shop.contractStartDate
                  ? format(shop.contractStartDate, "dd MMM, yyyy")
                  : "N/A"}{" "}
                -{" "}
                {shop.contractEndDate
                  ? format(shop.contractEndDate, "dd MMM, yyyy")
                  : "Ongoing"}
              </p>
            </div>
          </div>
        </section>

        {/* Section 4: Member & Stakeholder Details */}
        <section>
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <Briefcase className="w-5 h-5 mr-2 text-indigo-600" /> Business
            Ownership
          </h2>
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-gray-900">
                  {member.businessName}
                </h3>
                <p className="text-xs text-gray-500">
                  ID: {member.membershipNumber} • {member.businessType}
                </p>
              </div>
              <StatusBadge
                status={member.stakeholder.kycStatus}
                text={`KYC: ${member.stakeholder.kycStatus}`}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-y-6 px-6 py-6">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-gray-400 uppercase">
                  Contact Person
                </p>
                <div className="flex items-center space-x-2">
                  <UserIcon className="w-4 h-4 text-gray-400" />
                  <p className="text-sm font-medium overflow-hidden text-ellipsis">
                    {member.stakeholder.user.email}
                  </p>
                </div>
                <p className="text-sm text-gray-600 ml-6">
                  {member.stakeholder.user.phone}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-gray-400 uppercase">
                  Tax & Reg
                </p>
                <p className="text-sm font-medium">VAT: {member.taxIdNumber}</p>
                <p className="text-sm text-gray-600">
                  Reg: {member.registrationNumber}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-gray-400 uppercase">
                  Compliance
                </p>
                <div className="flex items-center space-x-2">
                  <ShieldCheck
                    className={`w-4 h-4 ${member.stakeholder.taxComplianceStatus === "COMPLIANT" ? "text-green-500" : "text-red-500"}`}
                  />
                  <p className="text-sm font-medium capitalize">
                    {member.stakeholder.taxComplianceStatus.toLowerCase()}
                  </p>
                </div>
                <p className="text-sm text-gray-600">
                  Member since: {format(member.membershipSince, "dd MMM, yyyy")}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Footer Meta */}
      <div className="bg-gray-50 px-8 py-4 border-t border-gray-200 flex justify-between items-center text-xs text-gray-400">
        <p>Last Updated: {new Date(shop.updatedAt).toLocaleString()}</p>
        <p>Shop ID: {shop.id}</p>
      </div>
    </div>
  );
};

function StatusBadge({ status, text }: { status: string; text: string }) {
  const isSuccess = ["active", "occupied", "verified", "compliant"].includes(
    status.toLowerCase(),
  );
  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${
        isSuccess
          ? "bg-green-100 text-green-700"
          : "bg-amber-100 text-amber-700"
      }`}
    >
      {text}
    </span>
  );
}

function Amenity({
  active,
  label,
  icon: Icon,
}: {
  active: boolean;
  label: string;
  icon: LucideIcon;
}) {
  return (
    <div
      className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-colors ${
        active
          ? "bg-blue-50 border-blue-100 text-blue-700"
          : "bg-gray-50 border-gray-100 text-gray-400"
      }`}
    >
      <Icon
        className={`w-4 h-4 ${active ? "text-blue-600" : "text-gray-300"}`}
      />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

function InfoItem({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number | null;
  icon?: LucideIcon;
}) {
  return (
    <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
      {Icon && <Icon className="w-5 h-5 text-gray-400 mt-0.5" />}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-tight">
          {label}
        </p>
        <p className="text-sm font-medium text-gray-900">{value || "N/A"}</p>
      </div>
    </div>
  );
}

function ShopSkeleton() {
  return (
    <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-pulse">
      {/* Header Section Skeleton */}
      <div className="bg-slate-900 px-8 py-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center space-x-3 w-full md:w-auto">
            {/* Back Button Placeholder */}
            <div className="size-10 bg-slate-800 rounded-md" />

            <div className="space-y-2">
              {/* Title Placeholder */}
              <div className="h-8 w-48 bg-slate-700 rounded" />
              {/* Subtitle Placeholder */}
              <div className="h-4 w-64 bg-slate-800 rounded" />
            </div>
          </div>
          <div className="flex gap-2">
            {/* Badge Placeholders */}
            <div className="h-6 w-20 bg-slate-700 rounded-full" />
            <div className="h-6 w-20 bg-slate-700 rounded-full" />
          </div>
        </div>
      </div>

      <div className="p-8 space-y-8">
        {/* Section 1: General Information */}
        <section>
          <div className="h-6 w-40 bg-gray-200 rounded mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-16 bg-gray-100 rounded-lg border border-gray-50"
              />
            ))}
          </div>
        </section>

        {/* Section 2: Utilities & Features */}
        <section>
          <div className="h-6 w-48 bg-gray-200 rounded mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 bg-gray-100 rounded-lg" />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-16 bg-gray-100 rounded-lg" />
            <div className="h-16 bg-gray-100 rounded-lg" />
          </div>
        </section>

        {/* Section 3: Financials & Contract */}
        <section className="bg-blue-50/50 p-6 rounded-xl border border-blue-100">
          <div className="h-6 w-52 bg-blue-100 rounded mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-3 w-20 bg-blue-100 rounded" />
                <div className="h-6 w-24 bg-blue-200 rounded" />
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: Business Ownership */}
        <section>
          <div className="h-6 w-44 bg-gray-200 rounded mb-4" />
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <div className="space-y-2">
                <div className="h-5 w-40 bg-gray-200 rounded" />
                <div className="h-3 w-32 bg-gray-200 rounded" />
              </div>
              <div className="h-6 w-24 bg-gray-200 rounded-full" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-y-6 px-6 py-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-3 w-24 bg-gray-100 rounded" />
                  <div className="h-4 w-32 bg-gray-200 rounded" />
                  <div className="h-4 w-28 bg-gray-100 rounded" />
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Footer Meta */}
      <div className="bg-gray-50 px-8 py-4 border-t border-gray-200 flex justify-between items-center">
        <div className="h-3 w-40 bg-gray-200 rounded" />
        <div className="h-3 w-32 bg-gray-200 rounded" />
      </div>
    </div>
  );
}
