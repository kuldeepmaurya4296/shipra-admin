'use client';

import { useEffect, useState } from 'react';
import {
    Users,
    Plane,
    Calendar,
    ArrowUpRight,
    Clock,
    CreditCard,
    MoreVertical,
    Activity
} from 'lucide-react';
import StatCard from '@/components/StatCard';
import Link from 'next/link';

interface Stats {
    users: number;
    pilots: number;
    birds: number;
    vertiports: number;
    bookings: number;
    revenue: number;
    activeFlights: number;
    pendingBookings: number;
}

interface Booking {
    id: string;
    userName: string;
    from: string;
    to: string;
    date: string;
    amount: number;
    status: string;
}

export default function Dashboard() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const res = await fetch('/api/stats');
                const result = await res.json();
                if (result.success && result.data) {
                    setStats(result.data.stats);
                    setRecentBookings(result.data.recentBookings || []);
                }
            } catch (error) {
                console.error('Error loading dashboard:', error);
                setRecentBookings([]);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    if (loading) return (
        <div className="space-y-8 animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-40 bg-white border border-gray-200 rounded-[2rem]" />
                ))}
            </div>
            <div className="h-[500px] bg-white border border-gray-200 rounded-[2.5rem]" />
        </div>
    );

    return (
        <div className="space-y-8 pb-10">
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                    <p className="text-gray-500 mt-1">Overview of your system's performance and recent activities.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                        Export Report
                    </button>
                    <Link href="/dashboard/bookings" className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors shadow-sm">
                        New Booking
                    </Link>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                <StatCard
                    title="Total Users"
                    value={stats?.users || 0}
                    icon={Users}
                    trend={{ value: '12.4%', isUp: true }}
                    color="purple"
                />
                <StatCard
                    title="Active Pilots"
                    value={stats?.pilots || 0} // Assuming 'pilots' means active pilots or similar for display
                    icon={Users} // Changed icon to Users for pilot count if Plane was too specific or keep Plane
                    trend={{ value: '5.1%', isUp: true }}
                    color="blue"
                />
                <StatCard
                    title="Revenue"
                    value={`₹${(stats?.revenue || 0).toLocaleString()}`}
                    icon={CreditCard}
                    trend={{ value: '24.8%', isUp: true }}
                    color="green"
                />
                <StatCard
                    title="Total Bookings"
                    value={stats?.bookings || 0}
                    icon={Calendar}
                    trend={{ value: '4.2%', isUp: false }}
                    color="yellow"
                />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Recent Bookings List */}
                <div className="xl:col-span-2 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-gray-900">Recent Bookings</h2>
                        <Link href="/dashboard/bookings" className="text-sm text-purple-600 hover:text-purple-700 font-medium hover:underline">
                            View All
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-gray-600 font-medium text-xs uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">User</th>
                                    <th className="px-6 py-4">Route</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 text-sm">
                                {recentBookings && recentBookings.length > 0 ? (
                                    recentBookings.map((booking) => (
                                        <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 font-medium text-gray-900">
                                                {booking.userName}
                                                <div className="text-xs text-gray-400 mt-0.5 font-normal">#{booking.id.slice(-6).toUpperCase()}</div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">
                                                {booking.from} <span className="mx-1 text-gray-400">→</span> {booking.to}
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">
                                                {new Date(booking.date).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                                                    booking.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                                                        booking.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                                            'bg-yellow-100 text-yellow-700'
                                                    }`}>
                                                    {booking.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right font-medium text-gray-900">
                                                ₹{booking.amount.toLocaleString()}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                            No recent bookings found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Performance / Simple Analytics */}
                <div className="space-y-6">
                    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">System Status</h3>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-green-100 text-green-600 rounded-lg">
                                        <Activity size={18} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">Operational</p>
                                        <p className="text-xs text-gray-500">System is running smoothly</p>
                                    </div>
                                </div>
                                <span className="text-sm font-bold text-green-600">99.9%</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                                        <Plane size={18} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">Active Flights</p>
                                        <p className="text-xs text-gray-500">Currently in air</p>
                                    </div>
                                </div>
                                <span className="text-sm font-bold text-gray-900">{stats?.activeFlights || 12}</span>
                            </div>
                        </div>

                        <div className="mt-6 pt-6 border-t border-gray-100">
                            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Hub Capacity</h4>
                            <div className="space-y-3">
                                {[
                                    { name: 'Mumbai', load: 85, color: 'bg-purple-500' },
                                    { name: 'Pune', load: 62, color: 'bg-green-500' },
                                    { name: 'Bangalore', load: 45, color: 'bg-blue-500' }
                                ].map((hub, i) => (
                                    <div key={i} className="space-y-1">
                                        <div className="flex justify-between text-xs">
                                            <span className="font-medium text-gray-700">{hub.name}</span>
                                            <span className="text-gray-500">{hub.load}%</span>
                                        </div>
                                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div className={`h-full ${hub.color}`} style={{ width: `${hub.load}%` }}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
