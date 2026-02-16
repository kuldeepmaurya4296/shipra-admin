'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    Plane,
    MapPin,
    Calendar,
    Settings,
    LogOut,
    Shield,
    BarChart3,
    X
} from 'lucide-react';

interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    adminName: string;
    adminEmail: string;
    onLogout: () => void;
}

const mainNavItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Users', href: '/dashboard/users', icon: Users },
    { label: 'Pilots', href: '/dashboard/pilots', icon: Shield },
    { label: 'Birds (eVTOL)', href: '/dashboard/birds', icon: Plane },
    { label: 'Vertiports', href: '/dashboard/vertiports', icon: MapPin },
    { label: 'Bookings', href: '/dashboard/bookings', icon: Calendar },
];

const secondaryNavItems = [
    { label: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
    { label: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export default function Sidebar({ isOpen, setIsOpen, adminName, adminEmail, onLogout }: SidebarProps) {
    const pathname = usePathname();

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <aside className={`fixed top-0 left-0 h-full w-[280px] bg-white border-r border-gray-200 z-50 transition-transform duration-300 ease-in-out lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {/* Logo Section */}
                <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                    <Link href="/dashboard" className="flex items-center gap-3 decoration-transparent">
                        <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-200">
                            <Plane size={22} className="text-white" />
                        </div>
                        <span className="text-xl font-bold text-gray-900 tracking-tight">
                            Shipra Admin
                        </span>
                    </Link>
                    <button onClick={() => setIsOpen(false)} className="lg:hidden p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 overflow-y-auto space-y-8 scrollbar-hide">
                    <div>
                        <h3 className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Main Menu</h3>
                        <div className="space-y-1">
                            {mainNavItems.map((item) => {
                                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group ${isActive
                                            ? 'bg-purple-50 text-purple-700'
                                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                            }`}
                                    >
                                        <item.icon size={20} className={isActive ? 'text-purple-600' : 'text-gray-400 group-hover:text-gray-600'} />
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <h3 className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Support & System</h3>
                        <div className="space-y-1">
                            {secondaryNavItems.map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group ${isActive
                                            ? 'bg-purple-50 text-purple-700'
                                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                            }`}
                                    >
                                        <item.icon size={20} className={isActive ? 'text-purple-600' : 'text-gray-400 group-hover:text-gray-600'} />
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </nav>

                {/* User Profile Footer */}
                <div className="p-4 border-t border-gray-200 bg-gray-50/50">
                    <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-200 shadow-sm">
                        <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center text-purple-700 font-bold text-lg">
                            {adminName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">{adminName}</p>
                            <p className="text-xs text-gray-500 truncate">{adminEmail}</p>
                        </div>
                        <button
                            onClick={onLogout}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="Logout"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}
