import React, { useState, useEffect, useRef } from "react";
import { MOCK_PRODUCTS } from "../constants";
import { Product, Sale, UserProfile, PaymentType } from "../types";
import {
  Plus,
  Trash2,
  Edit2,
  Package,
  Search,
  ShoppingCart,
  Calculator,
  X,
  Save,
  AlertTriangle,
  Loader,
  CreditCard,
  Smartphone,
  Building2,
  Upload,
  CheckCircle,
  Clock,
  FileText,
  ChevronRight,
} from "lucide-react";
import { PaymentGateway } from "./PaymentGateway";
import { ProductForm } from "./ProductForm";
import { BulkUploadModal } from "./BulkUploadModal";
import { ApiService } from "../services/api";
import { VendorFacilitySetup } from "./onboarding/VendorFacilitySetup";
import { ProductDetailsModal } from "./ProductDetailsModal";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";

// ─── Rent & Billing Portal ────────────────────────────────────────────────────
const PAYMENT_METHODS = [
  { id: "MTN_MOMO", label: "MTN Mobile Money", icon: <Smartphone size={20} className="text-yellow-500" />, color: "border-yellow-400 bg-yellow-50" },
  { id: "AIRTEL_MONEY", label: "Airtel Money", icon: <Smartphone size={20} className="text-red-500" />, color: "border-red-400 bg-red-50" },
  { id: "CARD", label: "Visa / Mastercard", icon: <CreditCard size={20} className="text-blue-500" />, color: "border-blue-400 bg-blue-50" },
  { id: "BANK", label: "Bank Transfer", icon: <Building2 size={20} className="text-slate-600" />, color: "border-slate-400 bg-slate-50" },
];

const MOCK_HISTORY = [
  { id: "PAY-001", period: "February 2026", amount: 4500000, method: "MTN_MOMO", status: "PAID", date: "Feb 15, 2026" },
  { id: "PAY-002", period: "January 2026",  amount: 4500000, method: "BANK",     status: "PAID", date: "Jan 12, 2026" },
  { id: "PAY-003", period: "December 2025", amount: 4500000, method: "CARD",     status: "PAID", date: "Dec 10, 2025" },
];

const STATUS_BADGE: Record<string, string> = {
  PAID:           "bg-emerald-100 text-emerald-700",
  PENDING_REVIEW: "bg-amber-100 text-amber-700",
  OVERDUE:        "bg-red-100 text-red-700",
};

const RentBillingPortal: React.FC<{ vendorId: string; onPayDigital: () => void }> = ({ onPayDigital }) => {
  const [payMode, setPayMode] = useState<"NONE" | "SELECT_METHOD" | "MANUAL">("NONE");
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleManualSubmit = () => {
    if (!receiptFile) return alert("Please attach a receipt image or PDF.");
    setSubmitSuccess(true);
    setPayMode("NONE");
    setTimeout(() => setSubmitSuccess(false), 4000);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
      {submitSuccess && (
        <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
          <CheckCircle className="text-emerald-600 flex-shrink-0" size={20} />
          <p className="text-emerald-800 font-medium text-sm">Receipt submitted for admin review. You'll be notified once verified.</p>
        </div>
      )}

      {/* Outstanding Summary Card */}
      <Card title="Facility Rent &amp; Billing — Shop #SH-4920">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
          {[
            { label: "Market", value: "Central City Plaza" },
            { label: "Level / Section", value: "Ground Floor · A4" },
            { label: "Monthly Rent", value: "4,500,000 UGX" },
            { label: "Due Date", value: "Apr 15, 2026" },
          ].map((r) => (
            <div key={r.label}>
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-0.5">{r.label}</p>
              <p className="text-sm font-semibold text-slate-800">{r.value}</p>
            </div>
          ))}
        </div>

        {/* Outstanding banner */}
        <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs text-red-400 uppercase font-bold tracking-widest mb-1">Outstanding Balance</p>
            <p className="text-3xl font-black text-red-600">UGX 4,500,000</p>
            <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><Clock size={12} /> Due in 6 days</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              onClick={() => { setPayMode("SELECT_METHOD"); setSelectedMethod(null); }}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm transition text-sm"
            >
              <CreditCard size={16} /> Pay via Digital Gateway
            </button>
            <button
              onClick={() => setPayMode("MANUAL")}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold rounded-lg shadow-sm transition text-sm"
            >
              <Upload size={16} /> Upload Physical Receipt
            </button>
          </div>
        </div>
      </Card>

      {/* Digital Gateway – Method Picker */}
      {payMode === "SELECT_METHOD" && (
        <Card title="Select Payment Method">
          <p className="text-sm text-slate-500 mb-4">Choose how you'd like to complete the payment. You'll be redirected to a secure checkout.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            {PAYMENT_METHODS.map((m) => (
              <button
                key={m.id}
                onClick={() => setSelectedMethod(m.id)}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition text-left ${selectedMethod === m.id ? m.color + " border-2" : "border-slate-200 hover:border-slate-300"}`}
              >
                {m.icon}
                <span className="font-semibold text-sm text-slate-800">{m.label}</span>
                {selectedMethod === m.id && <ChevronRight size={16} className="ml-auto text-slate-500" />}
              </button>
            ))}
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setPayMode("NONE")}>Cancel</Button>
            <Button
              onClick={() => { if (!selectedMethod) return alert("Select a payment method."); onPayDigital(); setPayMode("NONE"); }}
            >
              Proceed to Pay UGX 4,500,000
            </Button>
          </div>
        </Card>
      )}

      {/* Manual Receipt Upload */}
      {payMode === "MANUAL" && (
        <Card title="Upload Manual Payment Receipt">
          <p className="text-sm text-slate-500 mb-5">
            Attach proof of payment (bank slip, mobile money confirmation, or scan). The Market Master will verify and confirm within 24hrs.
          </p>
          <div className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Payment Reference / Transaction ID</label>
              <input type="text" placeholder="e.g. MTN-TXN-2398472" className="block w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Payment Method Used</label>
              <select className="block w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                <option>MTN Mobile Money</option>
                <option>Airtel Money</option>
                <option>Bank Transfer</option>
                <option>Cash at Office</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Attach Receipt <span className="text-red-500">*</span></label>
              <div
                onClick={() => fileRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-blue-400 rounded-xl p-6 text-center cursor-pointer transition"
              >
                <Upload size={28} className="mx-auto text-slate-400 mb-2" />
                {receiptFile ? (
                  <p className="text-sm font-medium text-emerald-600 flex items-center justify-center gap-2"><CheckCircle size={16} /> {receiptFile.name}</p>
                ) : (
                  <p className="text-sm text-slate-500">Click to upload image or PDF (max 5MB)</p>
                )}
                <input ref={fileRef} type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => setReceiptFile(e.target.files?.[0] ?? null)} />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setPayMode("NONE")}>Cancel</Button>
              <Button onClick={handleManualSubmit}>Submit for Review</Button>
            </div>
          </div>
        </Card>
      )}

      {/* Payment History */}
      <Card title="Payment History">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-400 uppercase border-b">
                <th className="pb-3 font-semibold">Period</th>
                <th className="pb-3 font-semibold">Amount</th>
                <th className="pb-3 font-semibold">Method</th>
                <th className="pb-3 font-semibold">Date</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MOCK_HISTORY.map((h) => (
                <tr key={h.id} className="text-slate-700">
                  <td className="py-3 font-medium">{h.period}</td>
                  <td className="py-3">UGX {h.amount.toLocaleString()}</td>
                  <td className="py-3 text-slate-500">{h.method.replace("_", " ")}</td>
                  <td className="py-3 text-slate-500">{h.date}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${STATUS_BADGE[h.status] || ""}`}>{h.status}</span>
                  </td>
                  <td className="py-3">
                    <button className="flex items-center gap-1 text-blue-600 hover:underline text-xs font-medium">
                      <FileText size={13} /> Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
// ─────────────────────────────────────────────────────────────────────────────


interface MyShopModuleProps {
  user?: UserProfile;
  isSupplier?: boolean;
}

export const MyShopModule: React.FC<MyShopModuleProps> = ({
  user,
  isSupplier,
}) => {
  const [activeTab, setActiveTab] = useState<"INVENTORY" | "POS" | "RENT" | "PROFILE">("INVENTORY");

  // Use vendorId from props or fallback to logic
  const vendorId = user?.vendorId || "vendor-unknown";

  // Inventory State
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);

  // Delete Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [deleteReason, setDeleteReason] = useState(
    "Discontinued - out of season",
  );

  // Shop/Stall Setup State
  const [setupModalOpen, setSetupModalOpen] = useState(false);

  // POS State
  const [cart, setCart] = useState<{ product: Product; qty: number }[]>([]);
  const [salesHistory, setSalesHistory] = useState<Sale[]>([]);
  const [isCheckout, setIsCheckout] = useState(false);

  // Load products from API
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setIsLoading(true);
        setError(null);

        console.log("📦 Loading products for vendorId:", vendorId);
        console.log("📦 User data:", user);
        console.log(
          "📦 Token in storage:",
          localStorage.getItem("mmis_token") ? "✅ Yes" : "❌ No",
        );

        const response = await ApiService.products.listByVendor(vendorId);

        console.log("✅ Product response:", response.data);

        if (response.data.success && response.data.data) {
          // Convert string numbers to actual numbers for calculations
          const processedProducts = response.data.data.map((p: Product) => ({
            ...p,
            price: typeof p.price === "string" ? parseFloat(p.price) : p.price,
            costPrice:
              typeof p.costPrice === "string"
                ? parseFloat(p.costPrice)
                : p.costPrice,
            wholesalePrice:
              typeof p.wholesalePrice === "string"
                ? parseFloat(p.wholesalePrice)
                : p.wholesalePrice,
            currentStock:
              typeof p.currentStock === "string"
                ? parseInt(p.currentStock)
                : p.currentStock,
            minStockLevel:
              typeof p.minStockLevel === "string"
                ? parseInt(p.minStockLevel)
                : p.minStockLevel,
            maxStockLevel:
              typeof p.maxStockLevel === "string"
                ? parseInt(p.maxStockLevel)
                : p.maxStockLevel,
            stock:
              typeof p.currentStock === "string"
                ? parseInt(p.currentStock)
                : p.currentStock, // For backward compat
          }));
          console.log("✅ Processed products:", processedProducts);
          setProducts(processedProducts);
        } else {
          setError("Failed to load products");
          setProducts(MOCK_PRODUCTS); // Fallback to mock
        }
      } catch (err: any) {
        console.error("❌ Error loading products:", {
          vendorId,
          message: err.message,
          status: err.response?.status,
          statusText: err.response?.statusText,
          responseData: err.response?.data,
          url: err.config?.url,
          method: err.config?.method,
        });
        setError("Could not connect to product service");
        setProducts(MOCK_PRODUCTS); // Fallback to mock
      } finally {
        setIsLoading(false);
      }
    };

    if (vendorId) {
      loadProducts();
    }
  }, [vendorId]);

  // --- Inventory Handlers ---
  const handleDelete = (id: string) => {
    setProductToDelete(id);
    setDeleteReason("Discontinued - out of season");
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;

    try {
      console.log(
        "🗑️ Deleting product:",
        productToDelete,
        "Reason:",
        deleteReason,
      );
      await ApiService.products.delete(productToDelete, deleteReason);
      console.log("✅ Product deleted");
      setProducts(products.filter((p) => p.id !== productToDelete));
      setDeleteModalOpen(false);
      setProductToDelete(null);
    } catch (err: any) {
      console.error("❌ Error deleting product:", err);
      // Close modal on error so user can see what happened or try again
      setDeleteModalOpen(false);
      alert(err.response?.data?.message || "Failed to delete product");
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (savedProduct: Product) => {
    if (editingProduct) {
      // Update existing product in list
      setProducts(
        products.map((p) => (p.id === savedProduct.id ? savedProduct : p)),
      );
    } else {
      // Add new product to list
      setProducts([savedProduct, ...products]);
    }
    setIsFormOpen(false);
    setEditingProduct(null);
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );
  const lowStockItems = products.filter((p) => {
    const stock =
      typeof p.currentStock === "string"
        ? parseInt(p.currentStock)
        : p.currentStock;
    const minLevel =
      typeof p.minStockLevel === "string"
        ? parseInt(p.minStockLevel)
        : p.minStockLevel;
    return stock < minLevel;
  }).length;

  // --- POS Handlers ---
  const addToCart = (product: Product) => {
    const stock =
      typeof product.currentStock === "string"
        ? parseInt(product.currentStock)
        : product.currentStock;
    const existing = cart.find((item) => item.product.id === product.id);
    const currentCartQty = existing ? existing.qty : 0;

    if (currentCartQty >= stock) {
      alert("Not enough stock available");
      return;
    }

    if (existing) {
      setCart(
        cart.map((item) =>
          item.product.id === product.id
            ? { ...item, qty: item.qty + 1 }
            : item,
        ),
      );
    } else {
      setCart([...cart, { product, qty: 1 }]);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.product.id !== productId));
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart(
      cart.map((item) => {
        if (item.product.id === productId) {
          const newQty = Math.max(1, item.qty + delta);
          const stock =
            typeof item.product.currentStock === "string"
              ? parseInt(item.product.currentStock)
              : item.product.currentStock;
          if (newQty > stock) {
            alert("Cannot exceed available stock");
            return item;
          }
          return { ...item, qty: newQty };
        }
        return item;
      }),
    );
  };

  const getNumValue = (val: string | number): number => {
    return typeof val === "string" ? parseFloat(val) : val;
  };

  const cartTotal = cart.reduce(
    (acc, item) => acc + getNumValue(item.product.price) * item.qty,
    0,
  );
  const cartTax = cartTotal * 0.18; // 18% VAT

  const handlePaymentSuccess = (txId: string, method: string) => {
    const newSale: Sale = {
      id: `sale-${Date.now()}`,
      date: new Date().toISOString(),
      items: cart.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        qty: i.qty,
        price: getNumValue(i.product.price),
      })),
      totalAmount: cartTotal,
      taxAmount: cartTax,
      paymentMethod: method as "CASH" | "MOMO" | "CARD",
    };

    setSalesHistory([newSale, ...salesHistory]);

    // Update Stock (Simulation)
    setProducts(
      products.map((p) => {
        const inCart = cart.find((c) => c.product.id === p.id);
        if (inCart) {
          const currentStock =
            typeof p.currentStock === "string"
              ? parseInt(p.currentStock)
              : p.currentStock;
          return {
            ...p,
            currentStock: Math.max(0, currentStock - inCart.qty),
            stock: Math.max(0, currentStock - inCart.qty),
          };
        }
        return p;
      }),
    );

    setCart([]);
    setIsCheckout(false);
  };

  return (
    <div className="space-y-6">
      {isCheckout && (
        <PaymentGateway
          amount={cartTotal}
          taxAmount={cartTax}
          paymentType={PaymentType.TAX} // Default for POS sale tax/levy
          vendorId={vendorId}
          description={`POS Sale: ${cart.length} items`}
          onSuccess={handlePaymentSuccess}
          onClose={() => setIsCheckout(false)}
        />
      )}

      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {isSupplier ? "Warehouse Inventory" : "My Facility"}
          </h2>
          <p className="text-slate-500 text-sm">
            Manage stock, sales, and pricing.
          </p>
        </div>

        {/* Application Navigation Tabs */}
        <div className="bg-slate-100 p-1 rounded-lg flex gap-1 overflow-x-auto">
          <button
            onClick={() => setActiveTab('INVENTORY')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition ${activeTab === 'INVENTORY' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Inventory
          </button>
          {!isSupplier && (
            <>
              <button
                onClick={() => setActiveTab('POS')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition flex items-center gap-2 ${activeTab === 'POS' ? 'bg-white shadow-sm text-green-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                POS Terminal <Calculator size={14} />
              </button>
              <button
                onClick={() => setActiveTab('RENT')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition flex items-center gap-2 ${activeTab === 'RENT' ? 'bg-white shadow-sm text-purple-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Rent & Billing
              </button>
            </>
          )}
          <button
            onClick={() => setActiveTab('PROFILE')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition ${activeTab === 'PROFILE' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
          >
            My Profile
          </button>
        </div>

        {activeTab === "INVENTORY" && (
          <div className="flex gap-2">
            <button
              onClick={() => setIsBulkModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition"
            >
              <Package size={16} /> Bulk Import
            </button>
            <button
              onClick={() => setSetupModalOpen(true)}
              disabled
              className="flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-lg text-sm font-medium enabled:hover:bg-indigo-100 transition disabled:text-indigo-400"
            >
              <Plus size={16} /> New Facility
            </button>
            <button
              onClick={handleAddProduct}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
            >
              <Plus size={16} /> Add Product
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-center gap-2 text-amber-800 text-sm">
          <AlertTriangle size={18} />
          <span>{error} - Showing mock data</span>
        </div>
      )}

      {lowStockItems > 0 && !isSupplier && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-center justify-between text-amber-800 text-sm animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <AlertTriangle size={18} />
            <span>
              <strong>Attention:</strong> {lowStockItems} items are running low
              on stock.
            </span>
          </div>
          <button className="text-amber-700 font-bold hover:underline">
            Create Requisition &rarr;
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader className="animate-spin text-blue-600" size={32} />
          <span className="ml-3 text-slate-600">Loading inventory...</span>
        </div>
      ) : activeTab === "INVENTORY" ? (
        <>
          {/*<Card title='Tech Haven Electronics #SH-4920'>
            <div className="grid grid-cols-2 gap-y-4 gap-x-6 mb-6">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Market Name</p>
                <p className="text-sm font-semibold text-gray-900">Central City Plaza</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Market Level</p>
                <p className="text-sm font-semibold text-gray-900">Ground Floor (L1)</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Monthly Rent</p>
                <p className="text-sm font-semibold text-gray-900">$1,200.00</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Last Paid</p>
                <p className="text-sm font-semibold text-gray-900">Feb 15, 2026</p>
              </div>
            </div>

            <div className="bg-gray-50 px-6 py-5 border-t border-gray-100 flex items-center justify-between rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Total Due</p>
                <p className="text-2xl font-bold text-red-600">$2,400.00</p>
              </div>
                <Button>Pay Now</Button>
            </div>
          </Card>*/}

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search items..."
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4">Item Name</th>
                  <th className="px-6 py-4">SKU</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Stock Level</th>
                  <th className="px-6 py-4">Unit Price (UGX)</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-slate-50 transition border-b border-slate-100 cursor-pointer group"
                    onClick={() => setViewingProduct(product)}
                  >
                    <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-2">
                      <div className="p-2 bg-slate-100 rounded text-slate-500">
                        <Package size={16} />
                      </div>
                      {product.name}
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-mono">
                      {product.sku}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {product.category}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold ${
                          ((typeof product.currentStock === "string"
                            ? parseInt(product.currentStock)
                            : product.currentStock) || 0) < 20
                            ? "bg-red-50 text-red-600"
                            : "bg-green-50 text-green-600"
                        }`}
                      >
                        {typeof product.currentStock === "string"
                          ? parseInt(product.currentStock)
                          : product.currentStock}{" "}
                        units
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {getNumValue(product.price).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditProduct(product);
                          }}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(product.id);
                          }}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-10 text-slate-400"
                    >
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : activeTab === "POS" ? (
        /* --- POS INTERFACE --- */
        <div className="flex flex-col lg:flex-row h-[calc(100vh-12rem)] gap-6">
          {/* Product Grid */}
          <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm p-4 overflow-y-auto">
            <div className="mb-4 relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Scan or Search Product..."
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((p) => (
                <button
                  key={p.id}
                  disabled={
                    ((typeof p.currentStock === "string"
                      ? parseInt(p.currentStock)
                      : p.currentStock) || 0) === 0
                  }
                  onClick={() => addToCart(p)}
                  className="text-left p-4 border border-slate-100 rounded-xl hover:border-green-400 hover:shadow-md transition-all group disabled:opacity-50 disabled:cursor-not-allowed bg-slate-50 hover:bg-white"
                >
                  <div className="text-xs text-slate-400 mb-1">
                    {p.category}
                  </div>
                  <div className="font-bold text-slate-800 mb-1 group-hover:text-green-700">
                    {p.name}
                  </div>
                  <div className="flex justify-between items-center mt-3">
                    <span className="font-bold text-slate-900">
                      {getNumValue(p.price).toLocaleString()}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded ${((typeof p.currentStock === "string" ? parseInt(p.currentStock) : p.currentStock) || 0) < 10 ? "bg-red-100 text-red-600" : "bg-slate-200 text-slate-600"}`}
                    >
                      Qty:{" "}
                      {typeof p.currentStock === "string"
                        ? parseInt(p.currentStock)
                        : p.currentStock}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Cart Sidebar */}
          <div className="lg:w-96 bg-white rounded-xl border border-slate-200 shadow-lg flex flex-col">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 rounded-t-xl">
              <div className="flex items-center gap-2 font-bold text-slate-800">
                <ShoppingCart size={20} /> Current Sale
              </div>
              <span className="text-xs text-slate-500">
                Order #{Date.now().toString().slice(-6)}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.length === 0 ? (
                <div className="text-center text-slate-400 py-10 text-sm">
                  Cart is empty
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex justify-between items-center border-b border-slate-50 pb-2"
                  >
                    <div>
                      <div className="font-medium text-slate-800">
                        {item.product.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {item.product.price.toLocaleString()} x {item.qty}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-slate-200 rounded-lg">
                        <button
                          onClick={() => updateCartQty(item.product.id, -1)}
                          className="px-2 py-1 hover:bg-slate-100 text-slate-600"
                        >
                          -
                        </button>
                        <span className="px-2 text-sm font-bold">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => updateCartQty(item.product.id, 1)}
                          className="px-2 py-1 hover:bg-slate-100 text-slate-600"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-slate-300 hover:text-red-500"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 rounded-b-xl space-y-4">
              <div className="flex justify-between items-center text-xs text-slate-500">
                <span>Subtotal</span>
                <span>{cartTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-xs text-slate-500">
                <span>VAT (18%)</span>
                <span>{cartTax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-lg font-bold text-slate-900 border-t border-slate-200 pt-2">
                <span>Total</span>
                <span>{cartTotal.toLocaleString()} UGX</span>
              </div>

              <button
                onClick={() => setIsCheckout(true)}
                disabled={cart.length === 0}
                className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg shadow-lg shadow-green-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Save size={18} /> Checkout & Pay
              </button>
            </div>
          </div>
        </div>
      ) : activeTab === "RENT" ? (
        /* --- RENT & BILLING PORTAL --- */
        <RentBillingPortal vendorId={vendorId} onPayDigital={() => setIsCheckout(true)} />
      ) : (
        /* --- PROFILE INTERFACE --- */
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <Card title="Vendor Profile">
                <div className="space-y-4 max-w-lg">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Account Owner Name</label>
                        <input type="text" defaultValue={user?.name || ""} className="block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Contact Number (Mobile Money Linked)</label>
                        <input type="text" defaultValue="" placeholder="+256" className="block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Business TIN (Tax Identification)</label>
                        <input type="text" defaultValue="TIN-4820120" className="block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border" />
                    </div>
                    <Button onClick={() => alert('Profile update queued.')}>Save Profile Updates</Button>
                </div>
            </Card>
        </div>
      )}

      {/* Product Form Modal */}
      <ProductForm
        vendorId={vendorId}
        facilities={user?.facilities || []}
        product={editingProduct || undefined}
        isOpen={isFormOpen}
        onCancel={() => {
          setIsFormOpen(false);
          setEditingProduct(null);
        }}
        onSubmit={handleFormSubmit}
      />

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 shadow-xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3 text-red-600">
                <div className="p-2 bg-red-100 rounded-lg">
                  <Trash2 size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-800">
                  Delete Product
                </h3>
              </div>
              <button
                onClick={() => setDeleteModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-slate-600 mb-4">
              Are you sure you want to delete this product? This action will
              archive the product but preserve sales history.
            </p>

            <div className="mb-6">
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Reason for deletion <span className="text-red-500">*</span>
              </label>
              <textarea
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 min-h-[80px]"
                placeholder="e.g., Out of season, damaged stock, etc."
              />
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition font-medium"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2 font-bold shadow-lg shadow-red-200"
              >
                <Trash2 size={18} /> Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {isBulkModalOpen && (
        <BulkUploadModal
          vendorId={vendorId}
          onCancel={() => setIsBulkModalOpen(false)}
          onSuccess={(result) => {
            // Convert created products to local Product format if needed, or just reload everything
            // Note: result.createdProducts is a simplified list {id, name, sku}
            // For simplicity, we just trigger a reload or prepend basic data
            console.log("Bulk upload success:", result);
            setIsBulkModalOpen(false);
            // Trigger a re-fetch of products to show the newly added ones
            // We can do this by just forcing the useEffect to run again or manually calling the API
            // For now let's just alert success and maybe reload the page or we could extract loadProducts to a function
            alert(
              `Successfully imported ${result.createdCount} products! reloading...`,
            );
            window.location.reload();
          }}
        />
      )}

      {/* Setup Modal */}
      {setupModalOpen && user && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-8 shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setSetupModalOpen(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-600"
            >
              <X size={24} />
            </button>
            <div className="mb-4">
              <h2 className="text-2xl font-bold text-slate-900">
                Add New Facility
              </h2>
              <p className="text-slate-500">
                Expand your business with another location.
              </p>
            </div>
            <VendorFacilitySetup
              user={user}
              onSuccess={() => {
                setSetupModalOpen(false);
                alert(
                  "New facility setup successfully! It will now appear in your facility list.",
                );
                window.location.reload();
              }}
            />
          </div>
        </div>
      )}
      {/* Product Details Modal */}
      {viewingProduct && (
        <ProductDetailsModal
          product={viewingProduct}
          isOpen={!!viewingProduct}
          onClose={() => setViewingProduct(null)}
          onEdit={(product) => {
            setViewingProduct(null);
            handleEditProduct(product);
          }}
        />
      )}
    </div>
  );
};
