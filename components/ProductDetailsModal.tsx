import React from 'react';
import { Product } from '../types';
import { X, Package, Tag, Barcode, Boxes, DollarSign, TrendingUp, Info, Activity, Clock } from 'lucide-react';

interface ProductDetailsModalProps {
    product: Product;
    isOpen: boolean;
    onClose: () => void;
    onEdit?: (product: Product) => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
    product,
    isOpen,
    onClose,
    onEdit,
}) => {
    if (!isOpen) return null;

    const getNumValue = (val: any) => {
        if (typeof val === 'number') return val;
        if (typeof val === 'string') return parseFloat(val) || 0;
        return 0;
    };

    const margin = getNumValue(product.price) > 0
        ? ((getNumValue(product.price) - getNumValue(product.costPrice)) / getNumValue(product.price) * 100).toFixed(2)
        : '0';

    const stockLevel = getNumValue(product.currentStock);
    const minStock = getNumValue(product.minStockLevel);
    const maxStock = getNumValue(product.maxStockLevel);

    let stockStatus = 'Healthy';
    let stockColor = 'bg-green-100 text-green-700';

    if (stockLevel <= 0) {
        stockStatus = 'Out of Stock';
        stockColor = 'bg-red-100 text-red-700';
    } else if (stockLevel <= minStock) {
        stockStatus = 'Low Stock';
        stockColor = 'bg-amber-100 text-amber-700';
    } else if (stockLevel >= maxStock && maxStock > 0) {
        stockStatus = 'Overstocked';
        stockColor = 'bg-blue-100 text-blue-700';
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white w-full max-w-2xl rounded-[32px] shadow-2xl overflow-hidden relative animate-in zoom-in-95 slide-in-from-bottom-4">
                {/* Header */}
                <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-200">
                            <Package size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-slate-900 tracking-tight">Product Insights</h2>
                            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{product.sku || 'No SKU'}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white rounded-xl transition-colors text-slate-400 hover:text-slate-600 shadow-sm"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Main Info */}
                        <div className="space-y-6">
                            <section>
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 block">Primary Identity</label>
                                <h1 className="text-3xl font-black text-slate-900 mb-2">{product.name}</h1>
                                <div className="flex flex-wrap gap-2">
                                    <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold flex items-center gap-1.5">
                                        <Tag size={12} /> {product.category}
                                    </span>
                                    <span className={`px-3 py-1 ${stockColor} rounded-full text-xs font-bold flex items-center gap-1.5`}>
                                        <Activity size={12} /> {stockStatus}
                                    </span>
                                    {product.isActive ? (
                                        <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold flex items-center gap-1.5">
                                            Active
                                        </span>
                                    ) : (
                                        <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-xs font-bold flex items-center gap-1.5">
                                            Inactive
                                        </span>
                                    )}
                                </div>
                            </section>

                            <section>
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 block">Financial Metrics (UGX)</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                        <div className="text-[10px] font-black text-slate-400 uppercase mb-1">Selling Price</div>
                                        <div className="text-xl font-black text-slate-900">{getNumValue(product.price).toLocaleString()}</div>
                                    </div>
                                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                        <div className="text-[10px] font-black text-slate-400 uppercase mb-1">Cost Price</div>
                                        <div className="text-xl font-black text-slate-600">{getNumValue(product.costPrice).toLocaleString()}</div>
                                    </div>
                                    <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 col-span-2 flex items-center justify-between">
                                        <div>
                                            <div className="text-[10px] font-black text-indigo-400 uppercase mb-1">Profit Margin</div>
                                            <div className="text-xl font-black text-indigo-700">{margin}%</div>
                                        </div>
                                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                                            <TrendingUp size={20} />
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Side Info */}
                        <div className="space-y-6">
                            <section>
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 block">Inventory Statistics</label>
                                <div className="p-6 bg-slate-900 rounded-[28px] text-white shadow-xl shadow-slate-200">
                                    <div className="flex justify-between items-end mb-6">
                                        <div>
                                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Current Stock</div>
                                            <div className="text-4xl font-black">{stockLevel} <span className="text-lg font-medium text-slate-400">{product.unit}</span></div>
                                        </div>
                                        <Boxes size={40} className="opacity-20" />
                                    </div>
                                    <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden mb-4">
                                        <div
                                            className="h-full bg-indigo-500 rounded-full"
                                            style={{ width: `${Math.min((stockLevel / (maxStock || stockLevel + 10)) * 100, 100)}%` }}
                                        ></div>
                                    </div>
                                    <div className="flex justify-between text-[10px] font-black uppercase tracking-tighter">
                                        <div className="text-red-400">Min: {minStock}</div>
                                        <div className="text-blue-400">Max: {maxStock || 'N/A'}</div>
                                    </div>
                                </div>
                            </section>

                            <section className="bg-amber-50 rounded-2xl p-4 border border-amber-100">
                                <div className="flex gap-3">
                                    <Barcode className="text-amber-600" size={20} />
                                    <div>
                                        <div className="text-[10px] font-black text-amber-800 uppercase mb-1">System Identifier</div>
                                        <code className="text-xs font-bold text-amber-700">{product.barcode || 'N/A'}</code>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 block">Description</label>
                                <p className="text-sm text-slate-600 leading-relaxed italic">
                                    {product.description || 'No description provided for this item.'}
                                </p>
                            </section>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-8 border-t border-slate-100 flex gap-4">
                    <button
                        onClick={onClose}
                        className="flex-1 h-14 rounded-2xl border border-slate-200 text-slate-600 font-black uppercase tracking-widest text-xs hover:bg-slate-50 transition-all"
                    >
                        Close View
                    </button>
                    {onEdit && (
                        <button
                            onClick={() => onEdit(product)}
                            className="flex-2 px-10 h-14 rounded-2xl bg-indigo-600 text-white font-black uppercase tracking-widest text-xs hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center gap-2"
                        >
                            <Info size={16} /> Edit Record
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
