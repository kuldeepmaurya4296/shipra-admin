'use client';

import { useEffect, useState, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import {
    ArrowLeft,
    User,
    Mail,
    Phone,
    MapPin,
    Shield,
    Calendar,
    CreditCard,
    Download,
    Loader2,
    CheckCircle,
    Activity,
    Clock
} from 'lucide-react';
import Link from 'next/link';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface UserDetails {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    role: string;
    whatsappNumber?: string;
    callingNumber?: string;
    aadharNumber?: string;
    panNumber?: string;
    currentAddress?: string;
    permanentAddress?: string;
    isVerified: boolean;
    createdAt: string;
    updatedAt?: string;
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

export default function UserDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const [user, setUser] = useState<UserDetails | null>(null);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    // Unwrap params
    const { id } = use(params);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [userRes, bookingsRes] = await Promise.all([
                fetch(`/api/users/${id}`),
                fetch(`/api/bookings?userId=${id}&limit=50`)
            ]);

            const userData = await userRes.json();
            const bookingsData = await bookingsRes.json();

            if (userData.success) setUser(userData.data);
            if (bookingsData.success) setBookings(bookingsData.data.bookings || []);
        } catch (error) {
            console.error('Error fetching details:', error);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const downloadReceipt = (booking: Booking, user: UserDetails) => {
        try {
            const doc = new jsPDF();

            // Colors
            const primaryColor = '#7e22ce'; // purple-700
            const secondaryColor = '#4b5563'; // gray-600

            // Header
            doc.setFillColor(primaryColor);
            doc.rect(0, 0, 210, 40, 'F');

            doc.setTextColor('#ffffff');
            doc.setFontSize(22);
            doc.setFont('helvetica', 'bold');
            doc.text('SHIPRA WORLD', 20, 25);

            doc.setFontSize(12);
            doc.setFont('helvetica', 'normal');
            doc.text('Electronic Ticket Receipt', 20, 32);

            // Booking Info
            doc.setTextColor(secondaryColor);
            doc.setFontSize(10);
            const rightX = 140;
            doc.text(`Booking ID:`, rightX, 20);
            doc.text(`Date:`, rightX, 26);
            doc.text(`Status:`, rightX, 32);

            doc.setTextColor('#ffffff');
            doc.setFont('helvetica', 'bold');
            doc.text(booking._id.slice(-8).toUpperCase(), rightX + 25, 20);
            doc.text(new Date(booking.date).toLocaleDateString(), rightX + 25, 26);
            doc.text(booking.status.toUpperCase(), rightX + 25, 32);

            let yPos = 60;

            // Passenger Details
            doc.setTextColor(primaryColor);
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text('PASSENGER DETAILS', 20, yPos);

            yPos += 10;
            autoTable(doc, {
                startY: yPos,
                head: [['Name', 'Contact', 'Email']],
                body: [[user.name, user.phone || 'N/A', user.email]],
                theme: 'striped',
                headStyles: { fillColor: primaryColor },
                styles: { fontSize: 10, cellPadding: 5 }
            });

            // Flight Details
            yPos = (doc as any).lastAutoTable.finalY + 20;
            doc.setTextColor(primaryColor);
            doc.setFontSize(14);
            doc.text('FLIGHT DETAILS', 20, yPos);

            yPos += 10;
            autoTable(doc, {
                startY: yPos,
                head: [['Route', 'Bird (eVTOL)', 'Schedule']],
                body: [[
                    `${booking.from} -> ${booking.to}`,
                    booking.birdNumber,
                    new Date(booking.date).toLocaleString()
                ]],
                theme: 'striped',
                headStyles: { fillColor: primaryColor },
                styles: { fontSize: 10, cellPadding: 5 }
            });

            // Payment Details
            yPos = (doc as any).lastAutoTable.finalY + 20;
            doc.setTextColor(primaryColor);
            doc.setFontSize(14);
            doc.text('PAYMENT SUMMARY', 20, yPos);

            yPos += 10;
            autoTable(doc, {
                startY: yPos,
                head: [['Description', 'Amount']],
                body: [
                    ['Flight Charges', `INR ${booking.amount}`],
                    ['Taxes & Fees', 'Included'],
                    ['Total Paid', `INR ${booking.amount}`]
                ],
                theme: 'grid',
                headStyles: { fillColor: secondaryColor },
                footStyles: { fillColor: primaryColor, fontStyle: 'bold' },
                columnStyles: { 1: { halign: 'right' } },
            });

            // Footer
            const pageHeight = doc.internal.pageSize.height;
            doc.setFillColor('#f3f4f6');
            doc.rect(0, pageHeight - 30, 210, 30, 'F');

            doc.setTextColor(secondaryColor);
            doc.setFontSize(8);
            doc.setFont('helvetica', 'normal');
            doc.text('Thank you for choosing Shipra World. This is a computer-generated receipt.', 105, pageHeight - 20, { align: 'center' });
            doc.text('For support, contact support@shipraworld.com', 105, pageHeight - 15, { align: 'center' });

            // Save
            doc.save(`Receipt_${booking._id.slice(-6)}.pdf`);
        } catch (error) {
            console.error('Error generating receipt:', error);
            alert('Failed to generate receipt');
        }
    };

    if (loading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <Loader2 className="animate-spin text-purple-600" size={32} />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="text-center py-20">
                <h2 className="text-xl font-semibold text-gray-900">User not found</h2>
                <button
                    onClick={() => router.back()}
                    className="mt-4 text-purple-600 hover:align-baseline"
                >
                    Go Back
                </button>
            </div>
        );
    }

    const totalSpent = bookings.reduce((sum, b) => sum + b.amount, 0);

    return (
        <div className="space-y-6 pb-10 animate-in fade-in duration-300">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link
                    href="/dashboard/users"
                    className="p-2 bg-white border border-gray-200 rounded-lg text-gray-600 hover:text-purple-600 hover:border-purple-200 transition-colors"
                >
                    <ArrowLeft size={20} />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span className="capitalize">{user.role} Profile</span>
                        <span>•</span>
                        <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Profile Info */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Profile Card */}
                    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-24 h-24 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 text-3xl font-bold mb-4">
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                            <h2 className="text-lg font-bold text-gray-900">{user.name}</h2>
                            <p className="text-sm text-gray-500 mb-4">{user.email}</p>

                            {user.updatedAt && (
                                <p className="text-xs text-gray-400 mb-4">
                                    Last Updated: {new Date(user.updatedAt).toLocaleDateString()}
                                </p>
                            )}

                            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${user.isVerified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                {user.isVerified ? <CheckCircle size={14} /> : <Activity size={14} />}
                                {user.isVerified ? 'Verified Account' : 'Pending Verification'}
                            </div>
                        </div>

                        <div className="mt-8 space-y-4">
                            <div className="flex items-center gap-3 text-sm text-gray-600">
                                <Phone size={16} className="text-gray-400" />
                                <span>{user.phone || 'No phone'}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-gray-600">
                                <Mail size={16} className="text-gray-400" />
                                <span>{user.email}</span>
                            </div>
                            {user.currentAddress && (
                                <div className="flex items-start gap-3 text-sm text-gray-600">
                                    <MapPin size={16} className="text-gray-400 mt-0.5" />
                                    <span>{user.currentAddress}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Additional Details */}
                    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                        <h3 className="font-semibold text-gray-900 mb-4">Identity & Docs</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs text-gray-500 uppercase tracking-wider">Aadhar Number</label>
                                <p className="text-sm font-mono text-gray-900">{user.aadharNumber || 'Not provided'}</p>
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 uppercase tracking-wider">PAN Number</label>
                                <p className="text-sm font-mono text-gray-900">{user.panNumber || 'Not provided'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Stats & Bookings */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex items-center gap-4">
                            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                                <Calendar size={24} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Bookings</p>
                                <p className="text-2xl font-bold text-gray-900">{bookings.length}</p>
                            </div>
                        </div>
                        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex items-center gap-4">
                            <div className="p-3 bg-green-50 text-green-600 rounded-lg">
                                <CreditCard size={24} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Spent</p>
                                <p className="text-2xl font-bold text-gray-900">₹{totalSpent.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>

                    {/* Bookings Table */}
                    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                            <h3 className="font-semibold text-gray-900">Booking History</h3>
                            <button className="text-sm text-purple-600 font-medium hover:text-purple-700">View All</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                    <tr>
                                        <th className="px-6 py-3 font-semibold">Route</th>
                                        <th className="px-6 py-3 font-semibold">Date</th>
                                        <th className="px-6 py-3 font-semibold">Amount</th>
                                        <th className="px-6 py-3 font-semibold">Status</th>
                                        <th className="px-6 py-3 font-semibold text-right">Receipt</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 text-sm">
                                    {bookings.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                                No bookings found for this user.
                                            </td>
                                        </tr>
                                    ) : (
                                        bookings.map((booking) => (
                                            <tr key={booking._id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="font-medium text-gray-900">{booking.from} → {booking.to}</div>
                                                    <div className="text-xs text-gray-500">{booking.birdNumber}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2 text-gray-600">
                                                        <Clock size={14} />
                                                        {new Date(booking.date).toLocaleDateString()}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 font-medium text-gray-900">
                                                    ₹{booking.amount}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${booking.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                        booking.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                                                            booking.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                                        }`}>
                                                        {booking.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button
                                                        onClick={() => downloadReceipt(booking, user!)}
                                                        className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-600 hover:text-purple-700 border border-purple-200 rounded-md px-2 py-1 hover:bg-purple-50 transition-colors"
                                                    >
                                                        <Download size={12} />
                                                        Receipt
                                                    </button>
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
