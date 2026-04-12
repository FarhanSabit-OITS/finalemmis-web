import axios from "axios";
import {
  GateToken,
  UserProfile,
  Vendor,
  PaymentMethod,
  PaymentType,
  Market,
} from "../types/index";
import { MARKETS } from "../constants";

// Initialize the API Client
// In development: uses Vite proxy (requests to /api are forwarded to backend)
// In production: uses the full API URL from env
const API_URL = import.meta.env.PROD
  ? import.meta.env.VITE_API_BASE_URL || "/api"
  : "/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Crucial for sending/receiving HTTP-only refresh cookies
});

// Request Interceptor: Attach JWT Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("mmis_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor: Handle Token Refresh
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and not already retried
    if (error.response?.status === 401 && !originalRequest._retry) {
      
      // If the error message indicates an expired token that might be refreshable
      const message = error.response.data?.message || "";
      const isExpired = message.includes("expired") || message.includes("Token has expired");
      
      // Don't try to refresh if we're already on the login or refresh page to avoid loops
      if (isExpired && !originalRequest.url.includes("/auth/login") && !originalRequest.url.includes("/auth/refresh")) {
        
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return api(originalRequest);
            })
            .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          console.log("🔄 Access token expired, attempting background refresh...");
          // We use the same api instance, it will send the refresh cookie because of withCredentials: true
          const refreshResponse = await api.post("/auth/refresh");
          const { accessToken } = refreshResponse.data.data;

          if (accessToken) {
            localStorage.setItem("mmis_token", accessToken);
            api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            
            processQueue(null, accessToken);
            console.log("✅ Token refreshed successfully");
            return api(originalRequest);
          }
        } catch (refreshError) {
          console.error("❌ Token refresh failed:", refreshError);
          processQueue(refreshError, null);
          
          // Only logout if refresh actually fails
          localStorage.removeItem("mmis_token");
          localStorage.removeItem("mmis_user");
          window.location.href = "/?session=expired";
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }
    }

    // Default logout for other 401s (like invalid token or no refresh cookie)
    if (error.response?.status === 401 && !originalRequest.url.includes("/auth/login")) {
       localStorage.removeItem("mmis_token");
       localStorage.removeItem("mmis_user");
       window.location.href = "/";
    }

    return Promise.reject(error);
  },
);

// Real API response type from backend
interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    user: {
      id: string;
      email: string;
      role: string;
      status: string;
      emailVerified: boolean;
      vendorId?: string;
      kycStatus?: string;
      facilities?: any[];
    };
  };
}

export const ApiService = {
  // --- Auth ---
  auth: {
    login: async (credentials: { email: string; password: string }) => {
      try {
        console.log("🔐 Attempting login with:", { email: credentials.email });

        const response = await api.post<LoginResponse>(
          "/auth/login",
          credentials,
        );

        console.log("✅ Login successful, response:", response.data);

        // Extract token and user from real API response
        const { accessToken, user } = response.data.data;

        // Store token
        if (accessToken) {
          localStorage.setItem("mmis_token", accessToken);
          console.log("✅ Token stored");
        }

        // Transform API user to UserProfile and store
        if (user) {
          const userProfile: UserProfile = {
            id: user.id,
            name: user.email.split("@")[0], // Use email prefix as name for now
            email: user.email,
            role: user.role as any,
            avatarUrl: undefined,
            kycStatus: user.kycStatus as any,
            isVerified: user.emailVerified,
            vendorId: user.vendorId,
            facilities: user.facilities,
            isVendor: user.role === "Vendor",
          };
          localStorage.setItem("mmis_user", JSON.stringify(userProfile));
          console.log("✅ User stored:", userProfile);
        }

        console.log("✅ Transformed user for return:", {
          id: user.id,
          role: user.role,
          facilitiesCount: user.facilities?.length || 0,
          isVerified: user.emailVerified,
        });

        // Return transformed response for backward compatibility
        return {
          data: {
            user: {
              id: user.id,
              name: user.email.split("@")[0],
              email: user.email,
              role: user.role,
              isVerified: user.emailVerified,
              kycStatus: user.kycStatus,
              vendorId: user.vendorId,
              facilities: user.facilities || [],
            },
            token: accessToken,
          },
        } as any;
      } catch (error: any) {
        console.error("❌ Login API Error:", {
          status: error.response?.status,
          statusText: error.response?.statusText,
          message: error.message,
          responseData: error.response?.data,
          config: {
            url: error.config?.url,
            method: error.config?.method,
            baseURL: error.config?.baseURL,
          },
        });
        throw error;
      }
    },

    register: (data: any) => api.post("/auth/register", data),
    
    vendorOnboarding: (data: any) => api.post("/auth/vendor-onboarding", data),

    verifyEmail: (token: string) => api.post("/auth/verify-email", { token }),

    verifyVendorEmail: (token: string) =>
      api.get("/auth/verify-vendor-email", { params: { token } }),

    setVendorPassword: (token: string, password: string) =>
      api.post("/auth/set-vendor-password", { token, password }),

    getMarkets: () => api.get("/auth/markets"),

    forgotPassword: (email: string) =>
      api.post("/auth/forgot-password", { email }),

    resetPassword: (token: string, password: any) =>
      api.post("/auth/reset-password", { token, password }),

    logout: () => {
      localStorage.removeItem("mmis_token");
      localStorage.removeItem("mmis_user");
      window.location.href = "/";
    },

    getMe: () => api.get("/auth/me"),
    getCurrentUser: () => {
      if (typeof window === 'undefined') return null;
      const user = localStorage.getItem("mmis_user");
      return user ? JSON.parse(user) as UserProfile : null;
    },
    updateProfile: (name: string) => api.post("/auth/update-profile", { name }),
    changePassword: (data: any) => api.post("/auth/change-password", data),
    
    // Administrative Registry
    getAdmins: (filters?: { level?: string; marketId?: string }) => 
      api.get("/auth/admins", { params: filters }),
      
    updateAdmin: (id: string, data: { name?: string; status?: string; level?: string; marketId?: string }) => 
      api.patch(`/auth/admins/${id}`, data),

    issueIdentity: (userId: string) => 
      api.post(`/auth/identity/${userId}`),
      
    updateIdentity: (userId: string, mmisId: string) => 
      api.patch(`/auth/identity/${userId}`, { mmisId }),
  },

  // --- Markets Registry ---
  markets: {
    getAll: (params?: any) => api.get("/markets", { params }),
    getHierarchy: (marketId: string) => api.get(`/markets/${marketId}/hierarchy`),
    getStaffRegistry: (marketId: string) => api.get(`/markets/${marketId}/staff`),
    getById: (id: string) => api.get(`/markets/${id}`),
    create: (data: any) => api.post("/markets", data),
    update: (id: string, data: any) => api.patch(`/markets/${id}`, data),
  },

  // --- User Applications (Role Access) ---
  applications: {
    submit: (formData: FormData) =>
      api.post("/applications/role-access", formData, {
        headers: { "Content-Type": "multipart/form-data" }, // Critical for file upload
      }),
    getMyApplications: () => api.get("/applications/me"),
  },

  // --- Gate & Financials ---
  gate: {
    // Backend should calculate VAT and Total based on category
    getFeeStructure: (category: string) =>
      api.get<{ base: number; vat: number; total: number }>(
        `/gate/fees?category=${category}`,
      ),

    // Generate the actual token after payment
    createEntryToken: (data: {
      plate: string;
      category: string;
      paymentRef: string;
    }) => api.post<GateToken>("/gate/entry", data),

    // Check exit status (calculates overstay)
    scanForExit: (tokenCode: string) =>
      api.post<{ token: GateToken; overstayFee: number; duration: number }>(
        "/gate/scan-exit",
        { tokenCode },
      ),

    // Finalize exit
    processExit: (tokenCode: string) => api.post("/gate/exit", { tokenCode }),

    getLogs: () => api.get<GateToken[]>("/gate/logs"),

    getParkingStatus: () => api.get<{ success: boolean; data: any[] }>("/market/tokens/parking-status"),
  },

  financials: {
    processPayment: (data: {
      amount: number;
      method: string;
      description: string;
      taxAmount?: number;
    }) => api.post<{ txId: string }>("/financials/pay", data),
  },

  // --- Payment Module ---
  payments: {
    // Vendor payment endpoints
    getVendorSummary: (vendorId: string) =>
      api.get<{ success: boolean; data: import("../types").PaymentSummary }>(
        `/vendors/${vendorId}/payments/summary`,
      ),
    getVendorRentPayments: (vendorId: string) =>
      api.get<{
        success: boolean;
        data: {
          payments: import("../types").RentPayment[];
          total: number;
          count: number;
        };
      }>(`/vendors/${vendorId}/payments/rent`),
    getVendorTaxPayments: (vendorId: string) =>
      api.get<{ success: boolean; data: import("../types").TaxPayment[] }>(
        `/vendors/${vendorId}/payments/tax`,
      ),
    getVendorPaymentHistory: (vendorId: string) =>
      api.get<{ success: boolean; data: import("../types").PaymentHistory[] }>(
        `/vendors/${vendorId}/payments/history`,
      ),

    // Payment processing
    uploadEvidence: (vendorId: string, file: File) => {
      const formData = new FormData();
      formData.append("vendorId", vendorId);
      formData.append("file", file);
      return api.post<{ success: boolean; data: any }>(
        "/payments/evidence",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
    },
    recordRentPayment: (data: {
      vendorId: string;
      contractId?: string;
      rentPaymentId?: string;
      amount: number;
      paymentMethod: PaymentMethod | string;
      paymentDate?: string;
      transactionId?: string;
      notes?: string;
      documentId: string;
      periodMonth?: string;
    }) =>
      api.post<{ success: boolean; data: any }>("/payments/rent/record", data),
    processRentPayment: (data: {
      contractId: string;
      amount: number;
      method: PaymentMethod;
      phoneNumber?: string;
    }) =>
      Promise.reject<any>(
        new Error(
          "Vendor self-payment flow is not configured for receipt-first admin recording.",
        ),
      ),
    processTaxPayment: (data: {
      vendorId: string;
      amount: number;
      taxType: PaymentType;
      method: PaymentMethod;
      phoneNumber?: string;
    }) =>
      Promise.reject<any>(
        new Error("Tax payment flow is not configured in the current backend."),
      ),

    // Admin payment endpoints
    getAdminCollections: () =>
      api.get<{
        success: boolean;
        data: import("../types").AdminPaymentCollections;
      }>("/admin/payments/collections"),
    getOutstandingPayments: (filters?: {
      page?: number;
      limit?: number;
      search?: string;
    }) =>
      api.get<{
        success: boolean;
        data: import("../types").OutstandingPaymentListResponse;
      }>("/admin/payments/outstanding", { params: filters }),
    getVendorsWithPayments: (filters?: {
      page?: number;
      limit?: number;
      search?: string;
    }) =>
      api.get<{
        success: boolean;
        data: import("../types").AdminVendorPaymentListResponse;
      }>("/admin/payments/vendors", { params: filters }),
    sendPaymentReminder: (data: {
      vendorId: string;
      paymentType: PaymentType;
      amount: number;
    }) =>
      api.post<{ success: boolean; message: string }>(
        "/admin/payments/send-reminder",
        data,
      ),
    
    // SuperAdmin Hub
    getRevenueHub: (filters?: { type?: string; marketId?: string; dateFrom?: string; dateTo?: string }) => 
      api.get("/payments/revenue-hub", { params: filters }),
  },

  // --- Vendors & General ---
  vendors: {
    getById: (id: string) => api.get<Vendor>(`/vendors/${id}`),
    setupFacility: (data: {
      marketId: string;
      facilityName: string;
      unitNumber?: string;
      monthlyRent: number;
    }) => api.post("/vendors/setup-facility", data),
    
    checkFacilityAvailability: (marketId: string, unitNumber: string) => 
      api.get("/facilities/check-availability", { params: { marketId, unitNumber } }),
  },

  // --- Products ---
  products: {
    // Create product
    create: (vendorId: string, productData: any) =>
      api.post(`/vendors/${vendorId}/products`, productData),

    // List products by vendor with optional filtering
    listByVendor: (vendorId: string, filters?: any) => {
      const params = new URLSearchParams();
      if (filters?.category) params.append("category", filters.category);
      if (filters?.page) params.append("page", filters.page);
      if (filters?.limit) params.append("limit", filters.limit);

      const queryString = params.toString();
      return api.get<any>(
        `/vendors/${vendorId}/products${queryString ? "?" + queryString : ""}`,
      );
    },

    // Get product details
    getById: (productId: string) => api.get<any>(`/products/${productId}`),

    // Update product
    update: (productId: string, productData: any) =>
      api.patch(`/products/${productId}`, productData),

    // Delete/Archive product
    delete: (productId: string, reason?: string) =>
      api.delete(`/products/${productId}`, {
        data: { reason: reason || "Discontinued" },
      }),

    // Bulk upload
    bulkUpload: (vendorId: string, file: File, dryRun?: boolean) => {
      const formData = new FormData();
      formData.append("file", file);
      if (dryRun) formData.append("dryRun", "true");

      return api.post<any>(
        `/vendors/${vendorId}/products/bulk-upload`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
    },
  },

  // --- SuperAdmin ---
  superadmin: {
    // Create a new vendor
    createVendor: (vendorData: any) =>
      api.post("/superadmin/vendors", vendorData),

    // Delete a vendor
    deleteVendor: (id: string) => api.delete(`/superadmin/vendors/${id}`),

    // Approve a vendor registration
    approveVendor: (id: string) =>
      api.post(`/superadmin/vendors/${id}/approve`),

    // Reject a vendor registration
    rejectVendor: (id: string) => api.post(`/superadmin/vendors/${id}/reject`),

    // Get all markets
    getMarkets: () => api.get<Market[]>("/markets").then(res => res.data),
  },

  // --- Notifications ---
  notifications: {
    getAll: () => api.get<any>("/notifications"),
    markAsRead: (id: string) => api.patch<any>(`/notifications/${id}/read`),
    dismiss: (id: string) => api.patch<any>(`/notifications/${id}/dismiss`),
  },

  // --- AI ---
  ai: {
    chat: (message: string) => api.post("/ai/chat", { message }),
    summarize: (text: string) => api.post("/ai/summarize", { text }),
  },

  // --- Market Staff ---
  staff: {
    getGateCounters: () => api.get("/market/staff/gate-counters"),
    createGateCounter: (data: any) =>
      api.post("/market/staff/gate-counters", data),
    deleteGateCounter: (id: string) =>
      api.delete(`/market/staff/gate-counters/${id}`),
  },
  tokens: {
    generateEntry: (data: any) => api.post("/market/tokens/entry", data),
    getDetails: (code: string) => api.get(`/market/tokens/${code}`),
    recordDispatch: (data: any) => api.post("/market/tokens/dispatch", data),
    recordExit: (data: any) => api.post("/market/tokens/exit", data),
    verifyIdentity: (data: { nationalId?: string; passportNumber?: string; taxIdNumber?: string }) => 
      api.post("/market/tokens/verify-identity", data),
  },

  // --- Admin Onboarding & Security ---
  adminOnboarding: {
    invite: (data: { 
      email: string; 
      recipientName: string; 
      adminLevel: string; 
      marketId?: string; 
      roleId?: string;
      manualPassword?: string;
    }) => api.post("/admin/onboarding/invite", data),
    
    verifyHandshake: (invitationToken: string, handshakeCode: string) => 
      api.post("/admin/onboarding/verify-handshake", { invitationToken, handshakeCode }),
    
    getRequests: () => api.get("/admin/onboarding/requests"),
  },

  marketAuthority: {
    generateHandshakeCode: (invitationId: string) => 
      api.post("/admin/onboarding/ma/generate-code", { invitationId }),
    
    emergencyLock: (invitationId: string, reason: string) => 
      api.post("/admin/onboarding/ma/emergency-lock", { invitationId, reason }),
  },

  bulk: {
    uploadUsers: (users: any[], file?: File, fieldMap?: any) => {
      const formData = new FormData();
      if (file) {
        formData.append("file", file);
        if (fieldMap) formData.append("fieldMap", JSON.stringify(fieldMap));
      } else {
        formData.append("users", JSON.stringify(users));
      }
      return api.post("/bulk/users", formData, { headers: { "Content-Type": "multipart/form-data" } });
    },
    uploadVendors: (vendors: any[], file?: File, fieldMap?: any) => {
      const formData = new FormData();
      if (file) {
        formData.append("file", file);
        if (fieldMap) formData.append("fieldMap", JSON.stringify(fieldMap));
      } else {
        formData.append("vendors", JSON.stringify(vendors));
      }
      return api.post("/bulk/vendors", formData, { headers: { "Content-Type": "multipart/form-data" } });
    },
    uploadFacilities: (facilities: any[], file?: File, fieldMap?: any) => {
      const formData = new FormData();
      if (file) {
        formData.append("file", file);
        if (fieldMap) formData.append("fieldMap", JSON.stringify(fieldMap));
      } else {
        formData.append("facilities", JSON.stringify(facilities));
      }
      return api.post("/bulk/facilities", formData, { headers: { "Content-Type": "multipart/form-data" } });
    },
  },


  // --- Asset & CCTV Management ---
  assets: {
    create: (data: any) => api.post("/assets", data),
    getMarketAssets: (marketId: string, type?: string) => 
      api.get(`/assets/market/${marketId}${type ? `?type=${type}` : ''}`),
    update: (id: string, data: any) => api.put(`/assets/${id}`, data),
    delete: (id: string) => api.delete(`/assets/${id}`),
  },

  // --- Helpdesk & Support ---
  support: {
    createTicket: (data: any) => api.post("/support", data),
    getTickets: (filters?: any) => api.get("/support", { params: filters }),
    updateTicket: (id: string, data: any) => api.put(`/support/${id}`, data),
    summarizeTicket: (id: string) => api.post(`/support/${id}/summarize`),
  },

  // --- Supplier Network & Bidding ---
  requisitions: {
    getOpen: (filters?: any) => api.get("/requisitions/open", { params: filters }),
    getById: (id: string) => api.get(`/requisitions/${id}`),
    placeBid: (requisitionId: string, data: any) => 
      api.post(`/requisitions/${requisitionId}/bids`, data),
    getMyBids: () => api.get("/requisitions/my-bids"),
    acceptBid: (requisitionId: string, data: { bidId: string; paymentTerms?: string; expectedDate?: string }) => 
      api.post(`/requisitions/${requisitionId}/accept-bid`, data),

    getSuppliers: () => api.get<{ success: boolean; data: any[] }>("/requisitions/suppliers"),
  },

  orders: {
    getMy: (filters?: any) => api.get("/orders/my", { params: filters }),
    getById: (id: string) => api.get(`/orders/${id}`),
    updateStatus: (id: string, status: string) => 
      api.patch(`/orders/${id}/status`, { status }),
  },

  deliveries: {
    create: (data: any) => api.post("/deliveries", data),
    getById: (id: string) => api.get(`/deliveries/${id}`),
    verify: (id: string, data: { action: 'ARRIVED' | 'RECEIVED'; notes?: string; items?: any[] }) => 
      api.patch(`/deliveries/${id}/verify`, data),
    generateGateToken: (data: { deliveryId: string; gateId?: string }) => 
      api.post("/market/tokens/supplier-delivery", data),
  },

  ratings: {
    submit: (supplierId: string, data: any) => 
      api.post(`/suppliers/${supplierId}/rate`, data),
  },
  compliance: {
    triggerAudit: () => api.post("/compliance/audit"),
    getDashboard: () => api.get("/compliance/dashboard"),
    getIdentityStats: () => api.get("/compliance/identity/stats"),
    getIdentityAnomalies: () => api.get("/compliance/identity/anomalies"),
  },

  // --- KYC & Identity ---
  kyc: {
    submit: (payload: {
      nidNumber: string;
      tinNumber: string;
      binnNumber?: string;
      stakeholderType?: string;
      hasBiometric?: boolean;
      documentRefs: { type: string; fileName: string; fileUrl: string; fileSize: number; mimeType: string }[];
    }) => api.post("/documents/kyc/submit", payload),

    getStatus: () => api.get("/documents/kyc/status"),

    getQueue: (status = "PENDING") =>
      api.get("/documents/kyc/queue", { params: { status } }),

    reviewSubmission: (submissionId: string, action: "APPROVED" | "REJECTED", notes?: string) =>
      api.patch(`/documents/kyc/${submissionId}/review`, { action, notes }),
  },

  // --- Documents & PDFs ---
  documents: {
    getAll: (filters?: any) => api.get("/documents", { params: filters }),
    getAlerts: (days?: number) => api.get("/documents/alerts", { params: { days } }),
    verify: (id: string, data: { status: string; notes?: string; verifiedById: string; expiryDate?: string }) => 
      api.patch(`/documents/${id}/verify`, data),
    getAnalyticsStats: (marketId?: string) =>
      api.get("/documents/analytics/stats", { params: { marketId } }),

    downloadContract: (contractId: string) =>
      api.get(`/documents/contract/${contractId}/pdf`, { responseType: "blob" }),
    downloadInvoice: (vendorId: string) =>
      api.get(`/documents/invoice/${vendorId}/pdf`, { responseType: "blob" }),
    downloadReceipt: (paymentId: string) =>
      api.get(`/documents/receipt/${paymentId}/pdf`, { responseType: "blob" }),
    downloadMarketReport: (marketId: string, period?: string) =>
      api.get(`/documents/analytics/${marketId}/report/pdf`, { responseType: "blob", params: { period } }),
    downloadForensicReport: (marketId: string) =>
      api.get(`/documents/forensic/${marketId}/pdf`, { responseType: "blob" }),
    downloadKycCertificate: (stakeholderId: string) =>
      api.get(`/market/tokens/kyc-certificate/${stakeholderId}`, { responseType: "blob" }),
    downloadTokenPdf: (tokenCode: string) =>
      api.get(`/market/tokens/${tokenCode}/pdf`, { responseType: "blob" }),
    triggerBatchInvoices: (marketId: string) =>
      api.post("/documents/batch/invoices", { marketId }),
    verifySignature: (hash: string, payload: any) =>
      api.get(`/documents/verify/${hash}`, { params: { payload: JSON.stringify(payload) } }),
  },
};

export default api;
