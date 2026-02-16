'use client';

import { useEffect, useState } from 'react';
import {
    BarChart3,
    TrendingUp,
    Users,
    Plane,
    Calendar,
    DollarSign,
    ArrowUpRight,
    ArrowDownRight,
} from 'lucide-react';
import {
    LineChart,
    Line,
    AreaChart,
    Area,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from 'recharts';

interface Stats {
    users: number;
    pilots: number;
    birds: number;
    vertiports: number;
    bookings: number;
    revenue: number;
}

export default function AnalyticsPage() {
    const [stats, setStats] = useState<Stats>({
        users: 0,
        pilots: 0,
        birds: 0,
        vertiports: 0,
        bookings: 0,
        revenue: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await fetch('/api/stats');
            const result = await res.json();
            if (result.success && result.data && result.data.stats) {
                setStats(result.data.stats);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    // Sample data for charts
    const revenueData = [
        { month: 'Jan', revenue: 125000, bookings: 45 },
        { month: 'Feb', revenue: 165000, bookings: 62 },
        { month: 'Mar', revenue: 198000, bookings: 78 },
        { month: 'Apr', revenue: 245000, bookings: 95 },
        { month: 'May', revenue: 312000, bookings: 112 },
        { month: 'Jun', revenue: 285000, bookings: 98 },
        { month: 'Jul', revenue: 356000, bookings: 135 },
        { month: 'Aug', revenue: 420000, bookings: 158 },
        { month: 'Sep', revenue: 385000, bookings: 142 },
        { month: 'Oct', revenue: 465000, bookings: 175 },
        { month: 'Nov', revenue: 532000, bookings: 198 },
        { month: 'Dec', revenue: 615000, bookings: 225 },
    ];

    const bookingStatusData = [
        { name: 'Confirmed', value: 45, color: '#10b981' },
        { name: 'Completed', value: 35, color: '#3b82f6' },
        { name: 'Pending', value: 12, color: '#f59e0b' },
        { name: 'Cancelled', value: 8, color: '#ef4444' },
    ];

    const routeData = [
        { route: 'BHO-DEL', bookings: 156 },
        { route: 'DEL-JAI', bookings: 134 },
        { route: 'MUM-BLR', bookings: 128 },
        { route: 'BLR-HYD', bookings: 112 },
        { route: 'DEL-MUM', bookings: 98 },
        { route: 'CHN-BLR', bookings: 87 },
    ];

    const userGrowthData = [
        { month: 'Jan', users: 120, pilots: 8 },
        { month: 'Feb', users: 185, pilots: 12 },
        { month: 'Mar', users: 268, pilots: 15 },
        { month: 'Apr', users: 372, pilots: 18 },
        { month: 'May', users: 485, pilots: 22 },
        { month: 'Jun', users: 592, pilots: 25 },
    ];

    const fleetUtilization = [
        { status: 'Active', count: 8, color: '#10b981' },
        { status: 'In Air', count: 3, color: '#3b82f6' },
        { status: 'Maintenance', count: 2, color: '#f59e0b' },
    ];

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
    };

    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white border border-gray-200 p-3 rounded-lg shadow-lg">
                    <p className="text-sm font-semibold text-gray-900 mb-2">{label}</p>
                    {payload.map((entry: any, index: number) => (
                        <p key={index} className="text-xs" style={{ color: entry.color }}>
                            {entry.name}: {entry.name.toLowerCase().includes('revenue') ? formatCurrency(entry.value) : entry.value}
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    if (loading) {
        return (
            <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-10">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
                <p className="text-sm text-gray-500">Comprehensive insights into your platform performance.</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
                            <DollarSign size={20} />
                        </div>
                        <span className="flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                            <ArrowUpRight size={12} className="mr-1" /> +24.5%
                        </span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.revenue)}</p>
                    <p className="text-sm text-gray-500">Total Revenue</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-green-100 text-green-600 rounded-lg">
                            <Calendar size={20} />
                        </div>
                        <span className="flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                            <ArrowUpRight size={12} className="mr-1" /> +18.2%
                        </span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{stats.bookings}</p>
                    <p className="text-sm text-gray-500">Total Bookings</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                            <Users size={20} />
                        </div>
                        <span className="flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                            <ArrowUpRight size={12} className="mr-1" /> +32.1%
                        </span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{stats.users}</p>
                    <p className="text-sm text-gray-500">Total Users</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-yellow-100 text-yellow-600 rounded-lg">
                            <Plane size={20} />
                        </div>
                        <span className="flex items-center text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">
                            <ArrowDownRight size={12} className="mr-1" /> -2.3%
                        </span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{stats.birds}</p>
                    <p className="text-sm text-gray-500">Fleet Size</p>
                </div>
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Revenue Chart */}
                <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Revenue Overview</h3>
                            <p className="text-sm text-gray-500">Monthly revenue for the year</p>
                        </div>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={revenueData}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#9333ea" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#9333ea" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                                <XAxis dataKey="month" stroke="#9ca3af" tick={{ fill: '#6b7280', fontSize: 12 }} />
                                <YAxis stroke="#9ca3af" tick={{ fill: '#6b7280', fontSize: 12 }} tickFormatter={(value) => `₹${value / 1000}K`} />
                                <Tooltip content={<CustomTooltip />} />
                                <Area type="monotone" dataKey="revenue" stroke="#9333ea" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" name="Revenue" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Booking Status */}
                <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Booking Status</h3>
                    <div className="h-[220px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={bookingStatusData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {bookingStatusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex flex-wrap justify-center gap-4 mt-4">
                        {bookingStatusData.map((item, index) => (
                            <div key={index} className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                                <span className="text-xs text-gray-500">{item.name} ({item.value}%)</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Popular Routes */}
                <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Popular Routes</h3>
                    <div className="h-[280px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={routeData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" horizontal={true} vertical={false} />
                                <XAxis type="number" stroke="#9ca3af" tick={{ fill: '#6b7280', fontSize: 12 }} />
                                <YAxis dataKey="route" type="category" stroke="#9ca3af" tick={{ fill: '#6b7280', fontSize: 12 }} width={70} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="bookings" fill="#10b981" radius={[0, 4, 4, 0]} name="Bookings" barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* User Growth */}
                <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">User Growth</h3>
                    <div className="h-[280px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={userGrowthData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                                <XAxis dataKey="month" stroke="#9ca3af" tick={{ fill: '#6b7280', fontSize: 12 }} />
                                <YAxis stroke="#9ca3af" tick={{ fill: '#6b7280', fontSize: 12 }} />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                <Line type="monotone" dataKey="users" stroke="#9333ea" strokeWidth={2} dot={{ fill: '#9333ea' }} name="Users" />
                                <Line type="monotone" dataKey="pilots" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} name="Pilots" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Fleet Utilization & Quick Stats */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Fleet Utilization */}
                <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Fleet Status</h3>
                    <div className="space-y-4">
                        {fleetUtilization.map((item, index) => (
                            <div key={index}>
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm text-gray-500">{item.status}</span>
                                    <span className="text-sm font-semibold" style={{ color: item.color }}>{item.count} birds</span>
                                </div>
                                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full rounded-full transition-all duration-500"
                                        style={{
                                            width: `${(item.count / 13) * 100}%`,
                                            backgroundColor: item.color,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-6 p-4 bg-gray-50 rounded-lg text-center">
                        <p className="text-3xl font-bold text-gray-900">
                            {((8 / 13) * 100).toFixed(0)}%
                        </p>
                        <p className="text-xs text-gray-500 uppercase tracking-wide mt-1">Fleet Availability</p>
                    </div>
                </div>

                {/* Quick Stats Table */}
                <div className="xl:col-span-2 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Platform Metrics</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                            <p className="text-xs text-gray-500 mb-1">Avg. Flight Duration</p>
                            <p className="text-2xl font-bold text-gray-900">42 <span className="text-sm font-normal text-gray-500">min</span></p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                            <p className="text-xs text-gray-500 mb-1">Customer Rating</p>
                            <p className="text-2xl font-bold text-yellow-600">4.8 <span className="text-sm font-normal text-gray-500">/ 5</span></p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                            <p className="text-xs text-gray-500 mb-1">Repeat Customers</p>
                            <p className="text-2xl font-bold text-green-600">68%</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                            <p className="text-xs text-gray-500 mb-1">Active Pilots</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.pilots}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                            <p className="text-xs text-gray-500 mb-1">Active Vertiports</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.vertiports}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                            <p className="text-xs text-gray-500 mb-1">On-time Rate</p>
                            <p className="text-2xl font-bold text-green-600">96%</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
