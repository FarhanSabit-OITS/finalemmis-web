import React from 'react';
import { Product } from '../types';
import { Edit2, Trash2, Eye } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (productId: string) => void;
  onView: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onEdit,
  onDelete,
  onView,
}) => {
  // Determine stock status
  const getStockStatus = () => {
    const stock = Number(product.currentStock || 0);
    const min = Number(product.minStockLevel || 0);
    const max = Number(product.maxStockLevel || 0);

    if (!min || !max) {
      return 'HEALTHY';
    }

    if (stock <= min) {
      return 'CRITICAL';
    } else if (stock <= (min + max) / 2) {
      return 'LOW';
    }
    return 'HEALTHY';
  };

  const stockStatus = getStockStatus();

  const getStatusColor = () => {
    switch (stockStatus) {
      case 'CRITICAL':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'LOW':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default:
        return 'bg-green-100 text-green-800 border-green-300';
    }
  };

  const getStockBadgeColor = () => {
    switch (stockStatus) {
      case 'CRITICAL':
        return 'bg-red-500';
      case 'LOW':
        return 'bg-yellow-500';
      default:
        return 'bg-green-500';
    }
  };

  // Calculate margin
  const margin = Number(product.costPrice)
    ? (((Number(product.price) - Number(product.costPrice)) / Number(product.costPrice)) * 100).toFixed(1)
    : '0';

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 truncate">{product.name}</h3>
          <p className="text-sm text-gray-600">{product.category}</p>
        </div>
        <span className={`text-xs px-2 py-1 rounded border ${getStatusColor()}`}>
          {stockStatus}
        </span>
      </div>

      {/* Stock Info */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Stock</span>
          <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${getStockBadgeColor()}`}></span>
            <span className="text-sm font-semibold text-gray-900">{product.currentStock} {product.unit}</span>
          </div>
        </div>
        {product.minStockLevel && product.maxStockLevel && (
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                stockStatus === 'CRITICAL'
                  ? 'bg-red-500'
                  : stockStatus === 'LOW'
                  ? 'bg-yellow-500'
                  : 'bg-green-500'
              }`}
              style={{
                width: `${Math.min(100, (Number(product.currentStock) / Number(product.maxStockLevel)) * 100)}%`,
              }}
            ></div>
          </div>
        )}
        <p className="text-xs text-gray-600 mt-1">
          Min: {product.minStockLevel || 'N/A'} | Max: {product.maxStockLevel || 'N/A'}
        </p>
      </div>

      {/* Pricing Info */}
      <div className="bg-gray-50 rounded p-3 mb-4">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <p className="text-gray-600">Cost Price</p>
            <p className="font-semibold text-gray-900">{Number(product.costPrice || 0).toFixed(2)}</p>
          </div>
          <div>
            <p className="text-gray-600">Sell Price</p>
            <p className="font-semibold text-gray-900">{Number(product.price || 0).toFixed(2)}</p>
          </div>
          {product.wholesalePrice && (
            <div>
              <p className="text-gray-600">Wholesale</p>
              <p className="font-semibold text-gray-900">{Number(product.wholesalePrice || 0).toFixed(2)}</p>
            </div>
          )}
          <div>
            <p className="text-gray-600">Margin</p>
            <p className="font-semibold text-blue-600">{margin}%</p>
          </div>
        </div>
      </div>

      {/* SKU & Barcode */}
      <div className="text-xs text-gray-600 mb-4 space-y-1">
        {product.sku && <p>SKU: <span className="font-mono">{product.sku}</span></p>}
        {product.barcode && <p>Barcode: <span className="font-mono">{product.barcode}</span></p>}
      </div>

      {/* Actions */}
      <div className="flex gap-2 border-t pt-3">
        <button
          onClick={() => onView(product)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors"
        >
          <Eye size={16} />
          View
        </button>
        <button
          onClick={() => onEdit(product)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm bg-amber-50 text-amber-600 rounded hover:bg-amber-100 transition-colors"
        >
          <Edit2 size={16} />
          Edit
        </button>
        <button
          onClick={() => {
            if (confirm('Are you sure you want to delete this product?')) {
              onDelete(product.id);
            }
          }}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors"
        >
          <Trash2 size={16} />
          Delete
        </button>
      </div>
    </div>
  );
};
