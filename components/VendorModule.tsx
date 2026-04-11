import React from "react";
import { UserRole } from "../types";
import { VendorTable } from "./VendorTable";

interface VendorModuleProps {
  userRole?: UserRole;
  currentUserId?: string;
  marketId?: string;
}

export const VendorModule: React.FC<VendorModuleProps> = ({
  userRole = UserRole.USER,
  currentUserId,
  marketId,
}) => {
  const isAdmin =
    userRole === UserRole.SUPER_ADMIN || userRole === UserRole.MARKET_ADMIN;
  const isSuperAdmin = userRole === UserRole.SUPER_ADMIN;

  if (isAdmin) {
    return (
      <div className="animate-in fade-in slide-in-from-bottom-4">
        <VendorTable canDelete={isSuperAdmin} userRole={userRole} />
      </div>
    );
  }

  return null;
};
