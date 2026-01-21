import React, { useState, useRef } from 'react';
import { X, Upload, AlertCircle, CheckCircle, Download } from 'lucide-react';
import { ApiService } from '../services/api';
import { BulkUploadResult } from '../types';

interface BulkUploadModalProps {
  vendorId: string;
  onSuccess: (result: BulkUploadResult) => void;
  onCancel: () => void;
}

export const BulkUploadModal: React.FC<BulkUploadModalProps> = ({
  vendorId,
  onSuccess,
  onCancel,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [dryRun, setDryRun] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BulkUploadResult | null>(null);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.csv')) {
        setError('Please select a CSV file');
        return;
      }
      setFile(selectedFile);
      setError('');
    }
  };

  const downloadTemplate = () => {
    const csvContent = `stall_id,name,category,subcategory,unit,price,cost_price,wholesale_price,sku,barcode,current_stock,min_stock,max_stock,description
stall-azwad-1,Fresh Tomatoes,Fresh Produce,Vegetables,kg,5000,3000,4500,PROD-TOMA-001,1234567890,50,10,100,Red ripe tomatoes
stall-azwad-1,Onions,Fresh Produce,Vegetables,kg,3000,1500,2800,PROD-ONIO-001,1234567891,80,20,150,Yellow onions
stall-azwad-1,Carrots,Fresh Produce,Vegetables,kg,4000,2000,3800,PROD-CARR-001,1234567892,60,15,120,Orange carrots`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'products_template.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await ApiService.products.bulkUpload(vendorId, file, dryRun);
      setResult(response.data.data);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Upload failed. Please try again.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmUpload = async () => {
    if (!file) return;

    setLoading(true);
    setError('');

    try {
      const response = await ApiService.products.bulkUpload(vendorId, file, false);
      setResult(response.data.data);
      onSuccess(response.data.data);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Upload failed. Please try again.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold">Bulk Upload Products</h2>
          <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* File Upload Section */}
          {!result ? (
            <>
              {/* Template Download */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-blue-900 mb-1">Need a template?</h3>
                    <p className="text-sm text-blue-700">Download the CSV template to see the required format</p>
                  </div>
                  <button
                    onClick={downloadTemplate}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors whitespace-nowrap"
                  >
                    <Download size={18} />
                    Download Template
                  </button>
                </div>
              </div>

              {/* File Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select CSV File <span className="text-red-500">*</span>
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="mx-auto text-gray-400 mb-3" size={32} />
                  <p className="text-gray-900 font-medium">Click to select a file or drag and drop</p>
                  <p className="text-gray-600 text-sm">CSV files only</p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {file && (
                  <p className="text-sm text-gray-600 mt-2">
                    Selected: <span className="font-mono font-semibold">{file.name}</span>
                  </p>
                )}
                {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
              </div>

              {/* Options */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="dryRun"
                    checked={dryRun}
                    onChange={(e) => setDryRun(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="dryRun" className="ml-3 text-sm font-medium text-gray-900">
                    Dry Run (Validate without saving)
                  </label>
                </div>
                <p className="text-sm text-gray-600">
                  Enable to validate your CSV file before importing. This will check for errors without saving any data.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 justify-end pt-4 border-t">
                <button
                  onClick={onCancel}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpload}
                  disabled={!file || loading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Processing...' : dryRun ? 'Validate' : 'Upload'}
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Results Section */}
              <div className="space-y-4">
                {/* Summary */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Upload Summary</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-white rounded p-3 border border-gray-200">
                      <p className="text-gray-600 text-sm">Total Rows</p>
                      <p className="text-2xl font-bold text-gray-900">{result.totalRows}</p>
                    </div>
                    {/* Handle both successCount (backend convention in generic controllers) vs createdCount (specific to this controller) */}
                    <div className="bg-white rounded p-3 border border-green-200">
                      <p className="text-gray-600 text-sm">{dryRun ? 'Valid Rows' : 'Created'}</p>
                      <p className="text-2xl font-bold text-green-600">
                        {dryRun ? ((result as any).validRows ?? 0) : result.createdCount}
                      </p>
                    </div>
                    <div className="bg-white rounded p-3 border border-red-200">
                      <p className="text-gray-600 text-sm">Failed</p>
                      <p className="text-2xl font-bold text-red-600">
                        {dryRun ? ((result as any).invalidRows ?? 0) : result.failedCount}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Errors */}
                {result.errors && result.errors.length > 0 && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h3 className="font-semibold text-red-900 mb-3 flex items-center gap-2">
                      <AlertCircle size={20} />
                      Errors Found
                    </h3>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {result.errors.map((error, idx) => (
                        <div key={idx} className="text-sm bg-white p-2 rounded border border-red-200">
                          <p className="font-semibold text-red-900">
                            Row {error.row}: {(error as any).field || (error as any).fields?.join(', ') || 'Unknown Issue'}
                          </p>
                          <p className="text-red-700">{error.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Success Message */}
                {(dryRun ? ((result as any).validRows ?? 0) : result.createdCount) > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                    <CheckCircle className="text-green-600 flex-shrink-0" size={24} />
                    <div>
                      <p className="font-semibold text-green-900">Success!</p>
                      <p className="text-green-700 text-sm">
                        {dryRun
                          ? `${(result as any).validRows} rows validated successfully. Ready to upload!`
                          : `${result.createdCount} products uploaded successfully.`}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 justify-end pt-4 border-t">
                {dryRun ? (
                  <>
                    <button
                      onClick={() => {
                        setResult(null);
                        setFile(null);
                        setError('');
                      }}
                      className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                      Upload Different File
                    </button>
                    {(dryRun ? ((result as any).invalidRows ?? 0) : result.failedCount) === 0 && (
                      <button
                        onClick={handleConfirmUpload}
                        disabled={loading}
                        className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                      >
                        {loading ? 'Uploading...' : 'Confirm Upload'}
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    onClick={onCancel}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Done
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
