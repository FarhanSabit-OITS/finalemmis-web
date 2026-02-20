import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { X, AlertCircle, Save, Loader } from 'lucide-react';
import { ApiService } from '../services/api';

interface ProductFormProps {
  vendorId: string;
  stalls?: Array<{ id: string; stallNumber: string; uniqueCode: string }>;
  product?: Product;
  isOpen: boolean;
  onSubmit: (product: Product) => void;
  onCancel: () => void;
}

export const ProductForm: React.FC<ProductFormProps> = ({
  vendorId,
  stalls = [],
  product,
  isOpen,
  onSubmit,
  onCancel,
}) => {
  const isEdit = !!product;

  const [formData, setFormData] = useState<Partial<Product>>({
    stallId: product?.stallId || (stalls.length > 0 ? stalls[0].id : ''),
    name: product?.name || '',
    category: product?.category || '',
    unit: product?.unit || 'kg',
    price: product?.price || 0,
    costPrice: product?.costPrice || 0,
    wholesalePrice: product?.wholesalePrice || 0,
    sku: product?.sku || '',
    barcode: product?.barcode || '',
    currentStock: product?.currentStock || 0,
    minStockLevel: product?.minStockLevel || 0,
    maxStockLevel: product?.maxStockLevel || 0,
    description: product?.description || '',
    isActive: product?.isActive !== false,
  });

  // Sync form data with product prop when it changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        stallId: product?.stallId || (stalls.length > 0 ? stalls[0].id : ''),
        name: product?.name || '',
        category: product?.category || '',
        unit: product?.unit || 'kg',
        price: product?.price || 0,
        costPrice: product?.costPrice || 0,
        wholesalePrice: product?.wholesalePrice || 0,
        sku: product?.sku || '',
        barcode: product?.barcode || '',
        currentStock: product?.currentStock || 0,
        minStockLevel: product?.minStockLevel || 0,
        maxStockLevel: product?.maxStockLevel || 0,
        description: product?.description || '',
        isActive: product?.isActive !== false,
      });
      // Clear errors when opening
      setErrors({});
    }
  }, [product, stalls, isOpen]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [skuCheckPending, setSkuCheckPending] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.stallId) newErrors.stallId = 'Stall is required';
    if (!formData.name) newErrors.name = 'Product name is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.sku && !isEdit) newErrors.sku = 'SKU is required';
    if (formData.price === undefined || (typeof formData.price === 'number' && formData.price <= 0)) newErrors.price = 'Valid price is required';
    if (formData.costPrice === undefined || (typeof formData.costPrice === 'number' && formData.costPrice <= 0)) newErrors.costPrice = 'Valid cost price is required';

    // Price validation
    if (formData.price && formData.costPrice && formData.price <= formData.costPrice) {
      newErrors.price = 'Selling price must be greater than cost price';
    }

    if (formData.wholesalePrice && formData.price && formData.wholesalePrice >= formData.price) {
      newErrors.wholesalePrice = 'Wholesale price must be less than selling price';
    }

    // Stock validation
    // Stock validation
    if (formData.minStockLevel !== undefined && formData.maxStockLevel !== undefined &&
      formData.minStockLevel >= formData.maxStockLevel) {
      newErrors.minStockLevel = 'Min stock must be less than max stock';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const numericFields = ['price', 'costPrice', 'wholesalePrice', 'currentStock', 'minStockLevel', 'maxStockLevel'];

    setFormData(prev => ({
      ...prev,
      [name]: numericFields.includes(name) ? (value ? parseFloat(value) : 0) : value,
    }));

    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const payload = {
        stallId: formData.stallId,
        name: formData.name,
        description: formData.description || '',
        category: formData.category,
        unit: formData.unit,
        price: formData.price,
        costPrice: formData.costPrice,
        wholesalePrice: formData.wholesalePrice,
        sku: formData.sku,
        barcode: formData.barcode,
        currentStock: formData.currentStock,
        minStockLevel: formData.minStockLevel,
        maxStockLevel: formData.maxStockLevel,
        isActive: formData.isActive !== false,
      };

      console.log('📝 Saving product:', { isEdit, productId: product?.id, payload });

      if (isEdit && product?.id) {
        // Update product
        const response = await ApiService.products.update(product.id, payload);
        console.log('✅ Product updated:', response.data);
        onSubmit(response.data.data || response.data);
      } else {
        // Create product
        const response = await ApiService.products.create(vendorId, payload);
        console.log('✅ Product created:', response.data);
        onSubmit(response.data.data || response.data);
      }
    } catch (error: any) {
      console.error('❌ Error saving product:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Failed to save product';

      // Map backend validation errors to form fields
      if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
        const backendErrors: Record<string, string> = {};
        error.response.data.errors.forEach((err: any) => {
          if (err.field === 'stockLevels') {
            backendErrors.minStockLevel = err.message;
          } else if (err.field) {
            backendErrors[err.field] = err.message;
          }
        });
        setErrors({ ...backendErrors, submit: errorMsg });
      } else {
        setErrors({ submit: errorMsg });
      }
    } finally {
      setLoading(false);
    }
  };

  const margin = (formData.price as number) && (formData.costPrice as number) ?
    ((((formData.price as number) - (formData.costPrice as number)) / (formData.costPrice as number)) * 100).toFixed(2) : '0';

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold">
            {isEdit ? 'Edit Product' : 'Create New Product'}
          </h2>
          <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Error Alert */}
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 rounded p-4 flex gap-3">
              <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
              <p className="text-red-700">{errors.submit}</p>
            </div>
          )}

          {/* Stall Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Stall <span className="text-red-500">*</span>
            </label>
            <select
              name="stallId"
              value={formData.stallId || ''}
              onChange={handleInputChange}
              disabled={isEdit}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.stallId ? 'border-red-500' : 'border-gray-300'
                }`}
            >
              <option value="">Select Stall</option>
              {stalls.map(stall => (
                <option key={stall.id} value={stall.id}>
                  {stall.stallNumber} ({stall.uniqueCode})
                </option>
              ))}
            </select>
            {errors.stallId && <p className="text-red-500 text-sm mt-1">{errors.stallId}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Product Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name || ''}
                onChange={handleInputChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                placeholder="e.g., Fresh Tomatoes"
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="category"
                value={formData.category || ''}
                onChange={handleInputChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.category ? 'border-red-500' : 'border-gray-300'
                  }`}
                placeholder="e.g., Fresh Produce"
              />
              {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category}</p>}
            </div>

            {/* Unit */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Unit <span className="text-red-500">*</span>
              </label>
              <select
                name="unit"
                value={formData.unit || 'kg'}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="kg">kg</option>
                <option value="piece">piece</option>
                <option value="box">box</option>
                <option value="liter">liter</option>
                <option value="dozen">dozen</option>
              </select>
            </div>

            {/* SKU */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                SKU {!isEdit && <span className="text-red-500">*</span>}
              </label>
              <input
                type="text"
                name="sku"
                value={formData.sku || ''}
                onChange={handleInputChange}
                disabled={isEdit}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 ${errors.sku ? 'border-red-500' : 'border-gray-300'
                  }`}
                placeholder="e.g., PROD-TOMA-001"
              />
              {errors.sku && <p className="text-red-500 text-sm mt-1">{errors.sku}</p>}
            </div>

            {/* Barcode */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Barcode
              </label>
              <input
                type="text"
                name="barcode"
                value={formData.barcode || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., 1234567890123"
              />
            </div>

            {/* Cost Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cost Price <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="costPrice"
                value={formData.costPrice || 0}
                onChange={handleInputChange}
                step="0.01"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.costPrice ? 'border-red-500' : 'border-gray-300'
                  }`}
                placeholder="0"
              />
              {errors.costPrice && <p className="text-red-500 text-sm mt-1">{errors.costPrice}</p>}
            </div>

            {/* Selling Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Selling Price <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="price"
                value={formData.price || 0}
                onChange={handleInputChange}
                step="0.01"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.price ? 'border-red-500' : 'border-gray-300'
                  }`}
                placeholder="0"
              />
              {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price}</p>}
              {!errors.price && (
                <p className="text-sm text-gray-600 mt-1">Margin: {margin}%</p>
              )}
            </div>

            {/* Wholesale Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Wholesale Price (optional)
              </label>
              <input
                type="number"
                name="wholesalePrice"
                value={formData.wholesalePrice || 0}
                onChange={handleInputChange}
                step="0.01"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.wholesalePrice ? 'border-red-500' : 'border-gray-300'
                  }`}
                placeholder="0"
              />
              {errors.wholesalePrice && <p className="text-red-500 text-sm mt-1">{errors.wholesalePrice}</p>}
            </div>

            {/* Current Stock */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Stock <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="currentStock"
                value={formData.currentStock || 0}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
            </div>

            {/* Min Stock Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Stock Level
              </label>
              <input
                type="number"
                name="minStockLevel"
                value={formData.minStockLevel || 0}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
            </div>

            {/* Max Stock Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Maximum Stock Level
              </label>
              <input
                type="number"
                name="maxStockLevel"
                value={formData.maxStockLevel || 0}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
              {errors.minStockLevel && <p className="text-red-500 text-sm mt-1">{errors.minStockLevel}</p>}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description || ''}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Product details..."
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-4 justify-end pt-4 border-t">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
