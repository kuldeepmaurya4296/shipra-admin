'use client';

import { useState } from 'react';
import {
    Search,
    Bell,
    ChevronDown,
    Menu,
    UserCircle,
    Settings,
    LogOut,
    ExternalLink
} from 'lucide-react';
import Link from 'next/link';

interface TopHeaderProps {
    onMenuClick: () => void;
    adminName: string;
    onLogout: () => void;
}

export default function TopHeader({ onMenuClick, adminName, onLogout }: TopHeaderProps) {
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

    return (
        <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-xl border-b border-gray-200">
            <div className="flex items-center gap-4">
                <button
                    onClick={onMenuClick}
                    className="p-2 lg:hidden text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
                >
                    <Menu size={20} />
                </button>

                <div className="relative hidden md:block">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search for everything..."
                        className="w-[320px] bg-gray-50 border border-gray-200 rounded-xl py-2.5 pl-11 pr-4 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all placeholder:text-gray-400"
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">


                <div className="h-8 w-[1px] bg-gray-200 mx-2 hidden sm:block"></div>

                <button className="relative p-2.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-all">
                    <Bell size={20} />
                    <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                </button>

                <div className="relative">
                    <button
                        onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                        className="flex items-center gap-3 p-1.5 pl-3 bg-white border border-gray-200 rounded-xl hover:border-purple-300 transition-all shadow-sm"
                    >
                        <span className="text-sm font-medium text-gray-700 hidden sm:inline">{adminName}</span>
                        <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center text-purple-700 text-sm font-bold border border-purple-200">
                            {adminName.charAt(0).toUpperCase()}
                        </div>
                        <ChevronDown size={16} className={`text-gray-400 transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isUserMenuOpen && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => setIsUserMenuOpen(false)}></div>
                            <div className="absolute right-0 mt-3 w-56 bg-white border border-gray-200 rounded-2xl p-2 shadow-lg z-20 animate-in fade-in zoom-in duration-200">
                                <Link
                                    href="/dashboard/settings"
                                    className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 hover:text-purple-700 hover:bg-purple-50 rounded-xl transition-all"
                                    onClick={() => setIsUserMenuOpen(false)}
                                >
                                    <UserCircle size={18} /> Profile Details
                                </Link>
                                <Link
                                    href="/dashboard/settings"
                                    className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 hover:text-purple-700 hover:bg-purple-50 rounded-xl transition-all"
                                    onClick={() => setIsUserMenuOpen(false)}
                                >
                                    <Settings size={18} /> Account Settings
                                </Link>
                                <div className="h-[1px] bg-gray-100 my-2"></div>
                                <button
                                    onClick={onLogout}
                                    className="flex items-center gap-3 w-full px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                >
                                    <LogOut size={18} /> Sign Out
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
