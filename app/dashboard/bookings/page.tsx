'use client';

import { useEffect, useState, useCallback } from 'react';
import {
    Plus,
    Edit2,
    Trash2,
    X,
    Calendar,
    ArrowRight,
    Loader2,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';

interface Booking {
    _id: string;
    userId: { name: string; email: string };
    birdId?: { name: string; model: string };
    birdNumber: string;
    from: string;
    to: string;
    date: string;
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
    amount: number;
    otp?: string;
    phone?: string;
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    pages: number;
}

export default function BookingsPage() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [pagination, setPagination] = useState<Pagination>({
        page: 1, limit: 10, total: 0, pages: 0
    });
    const [users, setUsers] = useState<any[]>([]);
    const [birds, setBirds] = useState<any[]>([]);
    const [vertiports, setVertiports] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
    const [formData, setFormData] = useState({
        userId: '', birdId: '', birdNumber: '', from: '', to: '',
        date: '', status: 'pending', amount: 0, phone: ''
    });
    const [saving, setSaving] = useState(false);

    const fetchBookings = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: pagination.page.toString(),
                limit: pagination.limit.toString(),
            });
            const res = await fetch(`/api/bookings?${params}`);
            const result = await res.json();
            if (result.success && result.data) {
                setBookings(result.data.bookings || []);
                setPagination(result.data.pagination);
            }
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoading(false);
        }
    }, [pagination.page, pagination.limit]);

    const fetchOptions = useCallback(async () => {
        try {
            const [usersRes, birdsRes, vertiportsRes] = await Promise.all([
                fetch('/api/users?limit=100'),
                fetch('/api/birds'),
                fetch('/api/vertiports')
            ]);

            const [usersData, birdsData, vertiportsData] = await Promise.all([
                usersRes.json(),
                birdsRes.json(),
                vertiportsRes.json()
            ]);

            if (usersData.success && usersData.data) setUsers(usersData.data.users || []);
            if (birdsData.success) setBirds(birdsData.data || []);
            if (vertiportsData.success) setVertiports(vertiportsData.data || []);
        } catch (error) {
            console.error('Error fetching options:', error);
        }
    }, []);

    useEffect(() => {
        fetchBookings();
        fetchOptions();
    }, [fetchBookings, fetchOptions]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const url = editingBooking ? `/api/bookings/${editingBooking._id}` : '/api/bookings';
            const method = editingBooking ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const result = await res.json();
            if (result.success) {
                setShowModal(false);
                fetchBookings();
            }
        } catch (error) {
            console.error('Error saving booking:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this booking?')) return;
        try {
            const res = await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
            const result = await res.json();
            if (result.success) fetchBookings();
        } catch (error) {
            console.error('Error deleting booking:', error);
        }
    };

    return (
        <div className="space-y-6 pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Bookings</h1>
                    <p className="text-sm text-gray-500">Manage flight reservations and transactions.</p>
                </div>
                <button
                    onClick={() => { setShowModal(true); setEditingBooking(null); setFormData({ userId: '', birdId: '', birdNumber: '', from: '', to: '', date: '', status: 'pending', amount: 0, phone: '' }); }}
                    className="inline-flex items-center px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors shadow-sm"
                >
                    <Plus size={18} className="mr-2" /> New Booking
                </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Reference ID</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Route</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center">
                                        <Loader2 className="animate-spin text-purple-600 mx-auto" size={24} />
                                    </td>
                                </tr>
                            ) : bookings.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500 text-sm">
                                        No bookings found.
                                    </td>
                                </tr>
                            ) : (
                                bookings.map((booking) => (
                                    <tr key={booking._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-mono text-xs text-gray-500">
                                                {booking._id.substring(18, 24).toUpperCase()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div>
                                                <div className="font-medium text-gray-900">{booking.userId?.name || 'Unknown'}</div>
                                                <div className="text-xs text-gray-500">{booking.userId?.email}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-sm text-gray-700">
                                                <span>{booking.from}</span>
                                                <ArrowRight size={14} className="text-gray-400" />
                                                <span>{booking.to}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-500">
                                                {new Date(booking.date).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-900">₹{booking.amount}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${booking.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                booking.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                                                    booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                        'bg-red-100 text-red-800'
                                                }`}>
                                                {booking.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => {
                                                        setEditingBooking(booking);
                                                        setFormData({
                                                            userId: (booking.userId as any)._id,
                                                            birdId: (booking.birdId as any)?._id || '',
                                                            birdNumber: booking.birdNumber,
                                                            from: booking.from,
                                                            to: booking.to,
                                                            date: booking.date.split('T')[0],
                                                            status: booking.status,
                                                            amount: booking.amount,
                                                            phone: booking.phone || ''
                                                        });
                                                        setShowModal(true);
                                                    }}
                                                    className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(booking._id)}
                                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                    <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
                        <p className="text-xs text-gray-500">
                            Page <span className="font-medium">{pagination.page}</span> of <span className="font-medium">{pagination.pages}</span>
                        </p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                                disabled={pagination.page === 1}
                                className="p-2 border border-gray-300 rounded-lg text-gray-500 hover:bg-white hover:text-gray-700 disabled:opacity-50 transition-colors"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <button
                                onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                                disabled={pagination.page === pagination.pages}
                                className="p-2 border border-gray-300 rounded-lg text-gray-500 hover:bg-white hover:text-gray-700 disabled:opacity-50 transition-colors"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200 my-8">
                        <div className="flex-none px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50 rounded-t-xl">
                            <h2 className="text-lg font-semibold text-gray-900">
                                {editingBooking ? 'Edit Booking' : 'New Booking'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            <form id="booking-form" onSubmit={handleSubmit} className="space-y-6">
                                {/* Trip Details */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                        <Calendar size={16} className="text-purple-600" />
                                        Trip Details
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Origin</label>
                                            <select
                                                required
                                                value={formData.from}
                                                onChange={(e) => setFormData({ ...formData, from: e.target.value })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all appearance-none"
                                            >
                                                <option value="">Select Origin</option>
                                                {vertiports.map((v) => (
                                                    <option key={v._id} value={v.name}>{v.name} ({v.city})</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Destination</label>
                                            <select
                                                required
                                                value={formData.to}
                                                onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all appearance-none"
                                            >
                                                <option value="">Select Destination</option>
                                                {vertiports.map((v) => (
                                                    <option key={v._id} value={v.name}>{v.name} ({v.city})</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Date</label>
                                            <input
                                                type="date"
                                                required
                                                value={formData.date}
                                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Bird (Optional)</label>
                                            <select
                                                value={formData.birdId}
                                                onChange={(e) => {
                                                    const selectedBird = birds.find(b => b._id === e.target.value);
                                                    setFormData({
                                                        ...formData,
                                                        birdId: e.target.value,
                                                        birdNumber: selectedBird ? selectedBird.registrationNumber : ''
                                                    });
                                                }}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all appearance-none font-mono"
                                            >
                                                <option value="">Select Bird</option>
                                                {birds.map((bird) => (
                                                    <option key={bird._id} value={bird._id}>{bird.name} - {bird.model}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Passenger & Payment */}
                                <div className="space-y-4 pt-4 border-t border-gray-100">
                                    <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                        <div className="w-4 h-4 rounded-full border-2 border-purple-600 flex items-center justify-center">
                                            <span className="w-2 h-2 rounded-full bg-purple-600"></span>
                                        </div>
                                        Passenger & Payment
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Passenger</label>
                                            <select
                                                required
                                                value={formData.userId}
                                                onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all appearance-none"
                                            >
                                                <option value="">Select Passenger</option>
                                                {users.map((user) => (
                                                    <option key={user._id} value={user._id}>{user.name} ({user.email})</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Amount (₹)</label>
                                            <input
                                                type="number"
                                                required
                                                value={formData.amount}
                                                onChange={(e) => setFormData({ ...formData, amount: e.target.value ? parseInt(e.target.value) : 0 })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                                            />
                                        </div>
                                        <div className="space-y-1.5 sm:col-span-2">
                                            <label className="text-sm font-medium text-gray-700">Status</label>
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                                {['pending', 'confirmed', 'cancelled', 'completed'].map((st) => (
                                                    <button
                                                        key={st}
                                                        type="button"
                                                        onClick={() => setFormData({ ...formData, status: st as any })}
                                                        className={`py-2 px-3 rounded-lg text-xs font-medium capitalize border transition-all ${formData.status === st
                                                            ? 'bg-purple-600 border-purple-600 text-white'
                                                            : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
                                                            }`}
                                                    >
                                                        {st}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                            </form>
                        </div>

                        <div className="flex-none px-6 py-4 border-t border-gray-100 bg-gray-50/50 rounded-b-xl flex gap-3 justify-end">
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                form="booking-form"
                                disabled={saving}
                                className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                            >
                                {saving && <Loader2 className="animate-spin" size={16} />}
                                {editingBooking ? 'Save Changes' : 'Create Booking'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
