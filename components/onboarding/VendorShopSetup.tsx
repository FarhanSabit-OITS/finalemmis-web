import React, { useState, useEffect } from 'react';
import { Store, MapPin, LayoutGrid, ArrowRight, CheckCircle2, Wallet } from 'lucide-react';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { ApiService } from '../../services/api';
import { UserProfile } from '../../types';

interface VendorShopSetupProps {
    user: UserProfile;
    onSuccess: (updatedUser: UserProfile) => void;
}

export const VendorShopSetup: React.FC<VendorShopSetupProps> = ({ user, onSuccess }) => {
    const [markets, setMarkets] = useState<{ id: string, name: string }[]>([]);
    const [selectedMarket, setSelectedMarket] = useState('');
    const [shopName, setShopName] = useState(user.name + "'s Shop");
    const [stallNumber, setStallNumber] = useState('');
    const [monthlyRent, setMonthlyRent] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        // Fetch markets
        ApiService.auth.getMarkets()
            .then(res => setMarkets(res.data.data))
            .catch(err => console.error('Failed to load markets:', err));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!selectedMarket) {
            setError('Please select a market.');
            return;
        }
        if (!shopName) {
            setError('Shop name is required.');
            return;
        }
        if (!monthlyRent || Number(monthlyRent) <= 0) {
            setError('Please enter a valid monthly rent amount.');
            return;
        }

        setLoading(true);

        try {
            const response = await ApiService.vendors.setupShop({
                marketId: selectedMarket,
                shopName,
                stallNumber: stallNumber || undefined,
                monthlyRent: Number(monthlyRent)
            });

            const { user: updatedUser } = response.data.data;

            // Update local storage
            const currentUser = JSON.parse(localStorage.getItem('mmis_user') || '{}');
            const newUserData = { ...currentUser, ...updatedUser };
            localStorage.setItem('mmis_user', JSON.stringify(newUserData));

            onSuccess(newUserData);

        } catch (err: any) {
            console.error('Setup Shop Error:', err);
            setError(err.response?.data?.message || 'Failed to create shop. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                        <Store size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg text-slate-900">Shop Configuration</h3>
                        <p className="text-sm text-slate-500">Set up your digital stall details.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 font-medium">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
                            <MapPin size={14} className="text-indigo-600" /> Market Location
                        </label>
                        <select
                            value={selectedMarket}
                            onChange={(e) => setSelectedMarket(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium transition-all"
                            required
                        >
                            <option value="">Select your market...</option>
                            {markets.map(m => (
                                <option key={m.id} value={m.id}>{m.name}</option>
                            ))}
                        </select>
                    </div>

                    <Input
                        label="Shop / Business Name"
                        icon={Store}
                        placeholder="e.g. Mama Mboga Fresh"
                        value={shopName}
                        onChange={(e: any) => setShopName(e.target.value)}
                        required
                    />

                    <Input
                        label="Stall Number (Optional)"
                        icon={LayoutGrid}
                        placeholder="e.g. S-01 (Leave empty to auto-assign)"
                        value={stallNumber}
                        onChange={(e: any) => setStallNumber(e.target.value)}
                    />

                    <Input
                        label="Monthly Rent (UGX)"
                        icon={Wallet}
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="e.g. 150000"
                        value={monthlyRent}
                        onChange={(e: any) => setMonthlyRent(e.target.value)}
                        required
                    />

                    <Button
                        type="submit"
                        loading={loading}
                        className="w-full h-12 font-bold shadow-lg shadow-indigo-100 mt-2"
                    >
                        Launch Shop <ArrowRight size={16} className="ml-2" />
                    </Button>
                </form>
            </div>

            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex gap-3">
                <CheckCircle2 className="text-blue-600 shrink-0 mt-0.5" size={20} />
                <p className="text-sm text-blue-800 leading-relaxed">
                    <strong>Note:</strong> Your monthly rent is saved during setup so the market team can manage rent and payment tracking correctly later on.
                </p>
            </div>
        </div>
    );
};
