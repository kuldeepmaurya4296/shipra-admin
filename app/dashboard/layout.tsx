'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import TopHeader from '@/components/TopHeader';

interface DashboardLayoutProps {
    children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [adminName, setAdminName] = useState('Administrator');
    const [adminEmail, setAdminEmail] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('admin_token');
        const email = localStorage.getItem('admin_email');
        const name = localStorage.getItem('admin_name');

        if (!token) {
            router.push('/');
        } else {
            setIsAuthenticated(true);
            if (email) setAdminEmail(email);
            if (name) setAdminName(name);
        }
        setLoading(false);
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_email');
        localStorage.removeItem('admin_name');
        localStorage.removeItem('admin_role');
        localStorage.removeItem('admin_id');
        localStorage.removeItem('admin_is_root');
        router.push('/');
    };

    if (loading) {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-gray-50">
                <div className="relative w-16 h-16">
                    <div className="absolute top-0 left-0 w-full h-full border-4 border-gray-200 rounded-full"></div>
                    <div className="absolute top-0 left-0 w-full h-full border-4 border-t-purple-600 rounded-full animate-spin"></div>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) return null;

    return (
        <div className="flex min-h-screen bg-gray-50 text-gray-900 selection:bg-purple-500/30 selection:text-purple-900">
            <Sidebar
                isOpen={sidebarOpen}
                setIsOpen={setSidebarOpen}
                adminName={adminName}
                adminEmail={adminEmail}
                onLogout={handleLogout}
            />

            {/* Desktop spacer */}
            <div className="hidden lg:block w-[280px] shrink-0" />

            <div className="flex-1 flex flex-col min-w-0">
                <TopHeader
                    onMenuClick={() => setSidebarOpen(true)}
                    adminName={adminName}
                    onLogout={handleLogout}
                />

                <main className="flex-1 p-6 lg:p-10 scrollbar-hide">
                    {children}
                </main>
            </div>
        </div>
    );
}
