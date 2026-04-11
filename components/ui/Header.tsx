import React, { useState, useEffect, useRef } from 'react';
import { LayoutDashboard, Search, X, ChevronRight, Store, Package, ShoppingBag, LogOut, ChevronDown } from 'lucide-react';
import { UserProfile } from '../../types';
import { NotificationCenter } from '../NotificationCenter';

interface HeaderProps {
  user: UserProfile | null;
  isSimplified?: boolean;
  onLogoClick?: () => void;
  onLogout?: () => void;
  onNavigate?: (view: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ user, isSimplified, onLogoClick, onLogout, onNavigate }) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Command Registry - Map of searchable terms to views/actions
  const getCommands = () => {
    if (!user) return [];
    
    const baseCommands = [
      { id: 'overview', title: 'Dashboard Home', description: 'Back to overview', view: 'overview', icon: LayoutDashboard },
      { id: 'profile', title: 'My Settings', description: 'Update profile and security', view: 'profile', icon: ChevronRight },
    ];

    if (user.role === 'SuperAdmin' || user.role === 'MarketMaster') {
      baseCommands.push(
        { id: 'registry', title: 'Market Registry', description: 'Manage markets and regions', view: 'registry', icon: Store },
        { id: 'vendors', title: 'Vendor Database', description: 'List of all active vendors', view: 'vendors', icon: Store },
        { id: 'registrations', title: 'New Registrations', description: 'Approve pending applications', view: 'registrations', icon: ChevronRight },
        { id: 'facilities', title: 'Facility Directory', description: 'View stalls and facilities', view: 'facilities', icon: ShoppingBag },
        { id: 'payments-admin', title: 'Financial Oversight', description: 'Admin collections and audits', view: 'payments-admin', icon: ChevronRight },
        { id: 'analytics', title: 'Market Analytics', description: 'Revenue and occupancy reports', view: 'analytics', icon: LayoutDashboard }
      );
    }

    if (user.role === 'Vendor' || user.isVendor) {
      baseCommands.push(
        { id: 'myshop', title: 'My Facility', description: 'Inventory and shop management', view: 'myshop', icon: Store },
        { id: 'orders', title: 'Purchase Orders', description: 'Incoming and outgoing orders', view: 'orders', icon: ShoppingBag },
        { id: 'requisitions', title: 'Restock Supply', description: 'Source from supplier network', view: 'requisitions', icon: Package },
        { id: 'payments', title: 'Payments & Receipts', description: 'Rent and tax history', view: 'payments', icon: ChevronRight }
      );
    }

    return baseCommands;
  };

  // Search logic
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const commands = getCommands();
    const filtered = commands.filter(cmd => 
      cmd.title.toLowerCase().includes(query.toLowerCase()) || 
      cmd.description.toLowerCase().includes(query.toLowerCase())
    );
    setResults(filtered);
  }, [query, user]);

  // Keyboard shortcut Ctrl/Cmd + K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCommandClick = (view: string) => {
    if (onNavigate) {
      onNavigate(view);
    }
    setQuery('');
    setResults([]);
    setSearchOpen(false);
  };

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [searchRef, userMenuRef]);

  return (
    <header className="h-16 px-6 flex items-center justify-between bg-white border-b border-slate-100 sticky top-0 z-10">
      <div className="flex items-center gap-2 cursor-pointer" onClick={onLogoClick}>
        <div className="bg-indigo-600 text-white p-1.5 rounded-lg">
          <LayoutDashboard size={20} />
        </div>
        <span className="text-lg font-bold text-slate-900 tracking-tight">MMIS</span>
      </div>
      
      {!isSimplified && user && (
        <>
          {/* Global Search Bar - Enabled Command Palette */}
          <div ref={searchRef} className="hidden md:block relative w-full max-w-md mx-4">
             <div className={`flex items-center bg-slate-100 rounded-lg px-3 py-2 border transition-all ${searchOpen ? 'border-indigo-500 ring-4 ring-indigo-50 bg-white' : 'border-transparent'}`}>
                <Search size={18} className="text-slate-400 shrink-0" />
                <input 
                  ref={inputRef}
                  type="text" 
                  placeholder="Press Ctrl+K to search commands..." 
                  className="bg-transparent border-none outline-none text-sm w-full ml-2 placeholder:text-slate-400 text-slate-900"
                  onFocus={() => setSearchOpen(true)}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {!query && <div className="hidden lg:block text-[10px] font-black bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded opacity-60">Ctrl+K</div>}
                {query && <button onClick={() => {setQuery(''); setResults([]);}}><X size={16} className="text-slate-400 hover:text-slate-600"/></button>}
             </div>

             {/* Search Results Dropdown */}
             {searchOpen && (query || results.length > 0) && (
               <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                 <div className="p-2">
                   {results.length > 0 ? (
                     results.map((result) => (
                       <button
                         key={result.id}
                         onClick={() => handleCommandClick(result.view)}
                         className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors text-left group"
                       >
                         <div className="bg-slate-100 group-hover:bg-indigo-100 text-slate-400 group-hover:text-indigo-600 p-2 rounded-lg transition-colors">
                           <result.icon size={18} />
                         </div>
                         <div>
                           <div className="text-sm font-bold text-slate-900">{result.title}</div>
                           <div className="text-xs text-slate-500">{result.description}</div>
                         </div>
                         <ChevronRight size={16} className="ml-auto text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                       </button>
                     ))
                   ) : query && (
                     <div className="p-8 text-center">
                       <div className="bg-slate-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                         <Search size={20} className="text-slate-400" />
                       </div>
                       <p className="text-sm font-medium text-slate-900">No commands found</p>
                       <p className="text-xs text-slate-500">Try searching "Vendor", "Market", or "Dashboard"</p>
                     </div>
                   )}
                 </div>
                 {results.length > 0 && (
                   <div className="bg-slate-50 px-4 py-2 border-t border-slate-100 flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                     <span>{results.length} actions found</span>
                     <span>Press ESC to close</span>
                   </div>
                 )}
               </div>
             )}
          </div>

          <div className="flex items-center gap-3">
            <NotificationCenter />
            <div ref={userMenuRef} className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 transition-colors group"
              >
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-bold text-slate-900">{user.name}</div>
                  <div className="text-xs text-slate-500">{user.role}</div>
                </div>
                <div className="w-9 h-9 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold">
                  {user.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <ChevronDown size={16} className={`text-slate-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2 z-50">
                  <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                    <div className="text-sm font-bold text-slate-900">{user.name}</div>
                    <div className="text-xs text-slate-500">{user.role}</div>
                  </div>
                  
                  <button
                    onClick={() => handleCommandClick('profile')}
                    className="w-full flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-slate-50 transition-colors font-medium border-b border-slate-50"
                  >
                    <Settings size={18} />
                    <span>Settings</span>
                  </button>

                  <button
                    onClick={() => {
                      if (onLogout) {
                        onLogout();
                      }
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors font-medium"
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </header>
  );
};

