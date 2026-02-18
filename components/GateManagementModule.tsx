import React, { useState } from 'react';
import { MOCK_PARKING_SLOTS } from '../constants';
import { ParkingSlot } from '../types';
import { GateTerminal } from './GateTerminal';
import {
    Truck, LayoutDashboard
} from 'lucide-react';

export const GateManagementModule: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'LOGISTICS' | 'PARKING'>('LOGISTICS');
    const [parkingSlots] = useState<ParkingSlot[]>(MOCK_PARKING_SLOTS);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-4">
                <div className="flex bg-slate-100 p-1 rounded-xl">
                    <button
                        onClick={() => setActiveTab('LOGISTICS')}
                        className={`px-6 py-2 text-sm font-bold rounded-lg transition ${activeTab === 'LOGISTICS' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
                    >
                        <LayoutDashboard size={16} className="inline mr-2" />
                        Terminal
                    </button>
                    <button
                        onClick={() => setActiveTab('PARKING')}
                        className={`px-6 py-2 text-sm font-bold rounded-lg transition ${activeTab === 'PARKING' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
                    >
                        <Truck size={16} className="inline mr-2" />
                        Parking Grid
                    </button>
                </div>
            </div>

            {activeTab === 'LOGISTICS' && (
                <GateTerminal />
            )}

            {activeTab === 'PARKING' && (
                <div className="space-y-6 animate-in fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
                            <h3 className="font-black text-slate-900 mb-6 flex items-center gap-3 text-lg">
                                <div className="p-2 bg-blue-100 text-blue-600 rounded-xl"><Truck size={20} /></div>
                                Zone A (Heavy Trucks)
                            </h3>
                            <div className="grid grid-cols-3 gap-4">
                                {parkingSlots.filter(s => s.zone === 'A').map(slot => (
                                    <div key={slot.id} className={`p-4 rounded-2xl border-2 text-center transition-all ${slot.status === 'OCCUPIED' ? 'bg-red-50 border-red-100' :
                                            slot.status === 'RESERVED' ? 'bg-amber-50 border-amber-100' :
                                                'bg-green-50 border-green-100'
                                        }`}>
                                        <div className="text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">{slot.number}</div>
                                        {slot.status === 'OCCUPIED' ? (
                                            <div className="text-xs font-black text-red-700 truncate font-mono">{slot.vehiclePlate}</div>
                                        ) : slot.status === 'RESERVED' ? (
                                            <div className="text-xs font-black text-amber-700">RES</div>
                                        ) : (
                                            <div className="text-xs font-black text-green-700">OPEN</div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
                            <h3 className="font-black text-slate-900 mb-6 flex items-center gap-3 text-lg">
                                <div className="p-2 bg-orange-100 text-orange-600 rounded-xl"><Truck size={20} /></div>
                                Zone B (Vans & Cars)
                            </h3>
                            <div className="grid grid-cols-3 gap-4">
                                {parkingSlots.filter(s => s.zone === 'B').map(slot => (
                                    <div key={slot.id} className={`p-4 rounded-2xl border-2 text-center transition-all ${slot.status === 'OCCUPIED' ? 'bg-red-50 border-red-100' :
                                            slot.status === 'RESERVED' ? 'bg-amber-50 border-amber-100' :
                                                'bg-green-50 border-green-100'
                                        }`}>
                                        <div className="text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">{slot.number}</div>
                                        {slot.status === 'OCCUPIED' ? (
                                            <div className="text-xs font-black text-red-700 truncate font-mono">{slot.vehiclePlate}</div>
                                        ) : slot.status === 'RESERVED' ? (
                                            <div className="text-xs font-black text-amber-700">RES</div>
                                        ) : (
                                            <div className="text-xs font-black text-green-700">OPEN</div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};