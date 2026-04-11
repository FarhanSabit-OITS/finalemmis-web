import React, { useState, useEffect, useRef } from 'react';
import { LayoutDashboard, Search, X, ChevronRight, Store, Package, ShoppingBag, LogOut, ChevronDown } from 'lucide-react';
import { UserProfile } from '../../types';
import { NotificationCenter } from '../NotificationCenter';

interface HeaderProps {
  user: UserProfile | null;
  isSimplified?: boolean;
  onLogoClick?: () => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, isSimplified, onLogoClick, onLogout }) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Search logic disabled until production search API is ready
  useEffect(() => {
    setResults([]);
  }, [query]);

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
          {/* Global Search Bar - Placeholder for future production search API */}
          <div ref={searchRef} className="hidden md:block relative w-full max-w-md mx-4">
             <div className={`flex items-center bg-slate-100 rounded-lg px-3 py-2 border transition-all ${searchOpen ? 'border-indigo-500 ring-2 ring-indigo-100 bg-white' : 'border-transparent'}`}>
                <Search size={18} className="text-slate-400 shrink-0" />
                <input 
                  type="text" 
                  placeholder="Global search coming soon..." 
                  disabled
                  className="bg-transparent border-none outline-none text-sm w-full ml-2 placeholder:text-slate-400 text-slate-900 cursor-not-allowed"
                  onFocus={() => setSearchOpen(true)}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && <button onClick={() => {setQuery(''); setResults([]);}}><X size={16} className="text-slate-400 hover:text-slate-600"/></button>}
             </div>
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
                  {user.name[0]}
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

