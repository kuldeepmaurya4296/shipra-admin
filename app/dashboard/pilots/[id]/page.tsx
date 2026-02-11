'use client';

import { useEffect, useState, useCallback, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    ArrowLeft,
    User,
    Mail,
    Phone,
    MapPin,
    Shield,
    Briefcase,
    Calendar,
    Plane,
    Activity,
    CheckCircle,
    XCircle,
    Loader2,
    Clock
} from 'lucide-react';
import Link from 'next/link';

interface PilotDetails {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    licenseNumber: string;
    experience: number;
    status: string;
    assignedBird?: {
        _id: string;
        name: string;
        model: string;
    };
    totalFlights: number;
    rating: number;
    whatsappNumber?: string;
    callingNumber?: string;
    createdAt: string;
    updatedAt?: string;
}

interface AdminDetails {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    role: string;
    isVerified: boolean;
    createdAt: string;
}

interface Booking {
    _id: string;
    from: string;
    to: string;
    date: string;
    status: string;
    amount: number;
    birdNumber: string;
}

export default function PilotDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const type = searchParams.get('type') || 'pilot';

    // Unwrap params
    const { id } = use(params);

    const [pilot, setPilot] = useState<PilotDetails | null>(null);
    const [admin, setAdmin] = useState<AdminDetails | null>(null);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const endpoint = type === 'admin' ? `/api/users/${id}` : `/api/pilots/${id}`;
            const res = await fetch(endpoint);
            const jsonData = await res.json();

            if (jsonData.success) {
                if (type === 'admin') {
                    setAdmin(jsonData.data);
                } else {
                    setPilot(jsonData.data);
                    // Fetch recent flights if pilot has assigned bird
                    if (jsonData.data.assignedBird?._id) {
                        const bookingsRes = await fetch(`/api/bookings?birdId=${jsonData.data.assignedBird._id}&limit=20`);
                        const bookingsJson = await bookingsRes.json();
                        if (bookingsJson.success) {
                            setBookings(bookingsJson.data.bookings || []);
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching details:', error);
        } finally {
            setLoading(false);
        }
    }, [id, type]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (loading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <Loader2 className="animate-spin text-purple-600" size={32} />
            </div>
        );
    }

    if (!pilot && !admin) {
        return (
            <div className="text-center py-20">
                <h2 className="text-xl font-semibold text-gray-900">Staff member not found</h2>
                <button
                    onClick={() => router.back()}
                    className="mt-4 text-purple-600 hover:underline"
                >
                    Go Back
                </button>
            </div>
        );
    }

    if (type === 'admin' && admin) {
        return (
            <div className="space-y-6 pb-10 animate-in fade-in duration-300">
                <div className="flex items-center gap-4">
                    <Link
                        href="/dashboard/pilots"
                        className="p-2 bg-white border border-gray-200 rounded-lg text-gray-600 hover:text-purple-600 hover:border-purple-200 transition-colors"
                    >
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{admin.name}</h1>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Shield size={14} className="text-red-600" />
                            <span>Administrator</span>
                            <span>•</span>
                            <span>Joined {new Date(admin.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>

                <div className="max-w-3xl">
                    <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm">
                        <div className="flex items-center gap-6 mb-8">
                            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center text-red-600 text-2xl font-bold">
                                {admin.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">{admin.name}</h2>
                                <p className="text-gray-500">{admin.email}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact Phone</label>
                                <div className="flex items-center gap-2 text-gray-900">
                                    <Phone size={16} className="text-gray-400" />
                                    <span>{admin.phone || 'Not provided'}</span>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Account Status</label>
                                <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-sm font-medium ${admin.isVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                    {admin.isVerified ? <CheckCircle size={14} /> : <Activity size={14} />}
                                    {admin.isVerified ? 'Verified' : 'Pending'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Pilot View
    return (
        <div className="space-y-6 pb-10 animate-in fade-in duration-300">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link
                    href="/dashboard/pilots"
                    className="p-2 bg-white border border-gray-200 rounded-lg text-gray-600 hover:text-purple-600 hover:border-purple-200 transition-colors"
                >
                    <ArrowLeft size={20} />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{pilot?.name}</h1>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Briefcase size={14} className="text-blue-600" />
                        <span>Pilot Profile</span>
                        <span>•</span>
                        <span>Joined {pilot?.createdAt ? new Date(pilot.createdAt).toLocaleDateString() : 'N/A'}</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Profile Info */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-3xl font-bold mb-4">
                                {pilot?.name.charAt(0).toUpperCase()}
                            </div>
                            <h2 className="text-lg font-bold text-gray-900">{pilot?.name}</h2>
                            <p className="text-sm text-gray-500 mb-4">{pilot?.licenseNumber}</p>

                            {pilot?.updatedAt && (
                                <p className="text-xs text-gray-400 mb-4">
                                    Last Updated: {new Date(pilot.updatedAt).toLocaleDateString()}
                                </p>
                            )}

                            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${pilot?.status === 'active' ? 'bg-green-100 text-green-700' :
                                pilot?.status === 'on-flight' ? 'bg-purple-100 text-purple-700' :
                                    'bg-gray-100 text-gray-700'
                                }`}>
                                <Activity size={14} />
                                <span className="capitalize">{pilot?.status}</span>
                            </div>
                        </div>

                        <div className="mt-8 space-y-4">
                            <div className="flex items-center gap-3 text-sm text-gray-600">
                                <Mail size={16} className="text-gray-400" />
                                <span>{pilot?.email}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-gray-600">
                                <Phone size={16} className="text-gray-400" />
                                <span>{pilot?.phone || 'No phone'}</span>
                            </div>
                            {pilot?.whatsappNumber && (
                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                    <span className="text-green-500 font-bold text-xs px-1 border border-green-200 rounded">WA</span>
                                    <span>{pilot.whatsappNumber}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                        <h3 className="font-semibold text-gray-900 mb-4">Professional Stats</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-500">Experience</span>
                                <span className="font-medium">{pilot?.experience} Years</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-500">Total Flights</span>
                                <span className="font-medium">{pilot?.totalFlights}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-500">Rating</span>
                                <span className="font-medium bg-yellow-50 text-yellow-700 px-2 py-0.5 rounded flex items-center gap-1">
                                    ★ {pilot?.rating}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Bookings & Activity */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Assigned Bird */}
                    {pilot?.assignedBird ? (
                        <div className="bg-purple-50 border border-purple-100 rounded-xl p-6 flex justify-between items-center">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
                                    <Plane size={24} />
                                </div>
                                <div>
                                    <p className="text-sm text-purple-700 font-medium uppercase tracking-wide">Currently Assigned Bird</p>
                                    <h3 className="text-lg font-bold text-gray-900">{pilot.assignedBird.name}</h3>
                                    <p className="text-sm text-gray-500">{pilot.assignedBird.model}</p>
                                </div>
                            </div>
                            <button className="text-sm font-medium text-purple-700 hover:text-purple-800">
                                View Bird Details
                            </button>
                        </div>
                    ) : (
                        <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 flex items-center justify-center text-gray-500">
                            No Bird Assigned
                        </div>
                    )}

                    {/* Recent Flights Table */}
                    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h3 className="font-semibold text-gray-900">Recent Flight Logs</h3>
                            <p className="text-xs text-gray-500 mt-1">Flights associated with assigned bird</p>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                    <tr>
                                        <th className="px-6 py-3 font-semibold">Route</th>
                                        <th className="px-6 py-3 font-semibold">Date</th>
                                        <th className="px-6 py-3 font-semibold">Bird</th>
                                        <th className="px-6 py-3 font-semibold">Status</th>
                                        <th className="px-6 py-3 font-semibold text-right">Revenue</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 text-sm">
                                    {bookings.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                                No recent flights found.
                                            </td>
                                        </tr>
                                    ) : (
                                        bookings.map((booking) => (
                                            <tr key={booking._id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 font-medium text-gray-900">
                                                    {booking.from} <span className="text-gray-400">→</span> {booking.to}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2 text-gray-600">
                                                        <Clock size={14} />
                                                        {new Date(booking.date).toLocaleDateString()}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-gray-600">
                                                    {booking.birdNumber}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${booking.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                        'bg-gray-100 text-gray-700'
                                                        }`}>
                                                        {booking.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right font-medium text-gray-900">
                                                    ₹{booking.amount}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
