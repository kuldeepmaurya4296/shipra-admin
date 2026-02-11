'use client';

import { useEffect, useState, useCallback } from 'react';
import {
    Plus,
    Edit2,
    Trash2,
    X,
    User,
    Shield,
    Briefcase,
    Phone,
    MapPin,
    Loader2,
    CheckCircle,
    Copy,
    Search
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Pilot {
    _id: string;
    name: string;
    email: string;
    licenseNumber: string;
    experience: number;
    status: 'active' | 'inactive' | 'on-duty';
    phone?: string;
    callingNumber?: string;
    whatsappNumber?: string;
    aadharNumber?: string;
    panNumber?: string;
    currentAddress?: string;
    permanentAddress?: string;
    otherDetails?: string;
}

interface AdminUser {
    _id: string;
    name: string;
    email: string;
    role: 'admin';
    phone?: string;
    isVerified: boolean;
    createdAt: string;
}

type StaffMember = (Pilot & { type: 'pilot' }) | (AdminUser & { type: 'admin' });

export default function PilotsPage() {
    const router = useRouter();
    const [staff, setStaff] = useState<StaffMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingMember, setEditingMember] = useState<StaffMember | null>(null);

    // Form logic
    const [role, setRole] = useState<'pilot' | 'admin'>('pilot');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        // Pilot specific
        licenseNumber: '',
        experience: 0,
        status: 'active',
        callingNumber: '',
        whatsappNumber: '',
        aadharNumber: '',
        panNumber: '',
        currentAddress: '',
        permanentAddress: '',
        otherDetails: ''
    });

    const [saving, setSaving] = useState(false);

    const fetchStaff = useCallback(async () => {
        setLoading(true);
        try {
            const [pilotsRes, adminsRes] = await Promise.all([
                fetch('/api/pilots'),
                fetch('/api/users?role=admin&limit=100') // Fetch admins
            ]);

            const pilotsResult = await pilotsRes.json();
            const adminsResult = await adminsRes.json();

            const pilots = (pilotsResult.data || []).map((p: any) => ({ ...p, type: 'pilot' }));
            const admins = (adminsResult.data?.users || []).map((a: any) => ({ ...a, type: 'admin' }));

            setStaff([...pilots, ...admins]);
        } catch (error) {
            console.error('Error fetching staff:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStaff();
    }, [fetchStaff]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            // Determine endpoint and method
            let url = '';
            let method = editingMember ? 'PUT' : 'POST';
            let payload: any = {};

            if (role === 'pilot') {
                url = editingMember ? `/api/pilots/${editingMember._id}` : '/api/pilots';
                payload = { ...formData };
            } else {
                url = editingMember ? `/api/users/${editingMember._id}` : '/api/users';
                payload = {
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    role: 'admin'
                };
                if (formData.password) payload.password = formData.password;
            }

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const result = await res.json();
            if (result.success) {
                setShowModal(false);
                fetchStaff();
            } else {
                alert(result.message || 'Operation failed');
            }
        } catch (error) {
            console.error('Error saving staff member:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string, type: 'pilot' | 'admin') => {
        if (!confirm('Are you sure you want to delete this staff member?')) return;
        try {
            const endpoint = type === 'pilot' ? '/api/pilots' : '/api/users';
            const res = await fetch(`${endpoint}/${id}`, { method: 'DELETE' });
            const result = await res.json();
            if (result.success) fetchStaff();
        } catch (error) {
            console.error('Error deleting staff member:', error);
        }
    };

    const openAddModal = () => {
        setEditingMember(null);
        setRole('pilot');
        setFormData({
            name: '', email: '', password: '', phone: '',
            licenseNumber: '', experience: 0, status: 'active',
            callingNumber: '', whatsappNumber: '', aadharNumber: '',
            panNumber: '', currentAddress: '', permanentAddress: '', otherDetails: ''
        });
        setShowModal(true);
    };

    const openEditModal = (member: StaffMember) => {
        setEditingMember(member);
        setRole(member.type);
        if (member.type === 'pilot') {
            setFormData({
                name: member.name,
                email: member.email,
                password: '',
                phone: member.phone || '',
                licenseNumber: member.licenseNumber,
                experience: member.experience,
                status: member.status,
                callingNumber: member.callingNumber || '',
                whatsappNumber: member.whatsappNumber || '',
                aadharNumber: member.aadharNumber || '',
                panNumber: member.panNumber || '',
                currentAddress: member.currentAddress || '',
                permanentAddress: member.permanentAddress || '',
                otherDetails: member.otherDetails || ''
            });
        } else {
            setFormData({
                name: member.name,
                email: member.email,
                password: '',
                phone: member.phone || '',
                licenseNumber: '', experience: 0, status: 'active',
                callingNumber: '', whatsappNumber: '', aadharNumber: '',
                panNumber: '', currentAddress: '', permanentAddress: '', otherDetails: ''
            });
        }
        setShowModal(true);
    };

    return (
        <div className="space-y-6 pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Staff Management</h1>
                    <p className="text-sm text-gray-500">Manage Pilots and Administrators.</p>
                </div>
                <button
                    onClick={openAddModal}
                    className="inline-flex items-center px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors shadow-sm"
                >
                    <Plus size={18} className="mr-2" /> Add Staff
                </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status/Ref</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {loading ? (
                                <tr><td colSpan={5} className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-purple-600" /></td></tr>
                            ) : staff.length === 0 ? (
                                <tr><td colSpan={5} className="p-8 text-center text-gray-500">No staff found.</td></tr>
                            ) : (
                                staff.map((member) => (
                                    <tr
                                        key={member._id}
                                        onClick={() => router.push(`/dashboard/pilots/${member._id}?type=${member.type}`)}
                                        className="hover:bg-gray-50 transition-colors cursor-pointer"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-900">{member.name}</div>
                                            <div className="text-xs text-gray-500">{member.email}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${member.type === 'admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                                                }`}>
                                                {member.type === 'admin' ? <Shield size={12} className="mr-1" /> : <User size={12} className="mr-1" />}
                                                {member.type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {member.phone || '-'}
                                        </td>
                                        <td className="px-6 py-4">
                                            {member.type === 'pilot' ? (
                                                <div>
                                                    <div className="text-xs font-mono bg-gray-100 px-1 rounded w-fit mb-1">{member.licenseNumber}</div>
                                                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${member.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{member.status}</span>
                                                </div>
                                            ) : (
                                                <span className="text-xs text-gray-400">Admin Account</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); openEditModal(member); }}
                                                    className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleDelete(member._id, member.type); }}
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
            </div>

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200 my-8">
                        <div className="flex-none px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50 rounded-t-xl">
                            <h2 className="text-lg font-semibold text-gray-900">
                                {editingMember ? `Edit ${role === 'pilot' ? 'Pilot' : 'Admin'}` : 'Add New Staff'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            <form id="pilot-form" onSubmit={handleSubmit} className="space-y-6">
                                {/* Role Selection (Only on creation) */}
                                {!editingMember && (
                                    <div className="bg-gray-50 p-4 rounded-lg flex items-center justify-center gap-6">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                checked={role === 'pilot'}
                                                onChange={() => setRole('pilot')}
                                                className="w-5 h-5 text-purple-600"
                                            />
                                            <span className="font-medium">Pilot</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                checked={role === 'admin'}
                                                onChange={() => setRole('admin')}
                                                className="w-5 h-5 text-purple-600"
                                            />
                                            <span className="font-medium">Administrator</span>
                                        </label>
                                    </div>
                                )}

                                {/* Common Fields */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                        <User size={16} className="text-purple-600" />
                                        Basic Information
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Full Name</label>
                                            <input
                                                required
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full px-3 py-2 border rounded-lg"
                                                placeholder="Full Name"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Email</label>
                                            <input
                                                required
                                                type="email"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                className="w-full px-3 py-2 border rounded-lg"
                                                placeholder="Email Address"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Phone</label>
                                            <input
                                                type="tel"
                                                value={formData.phone}
                                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                className="w-full px-3 py-2 border rounded-lg"
                                                placeholder="Phone Number"
                                            />
                                        </div>
                                        {!editingMember && (
                                            <div className="space-y-1.5">
                                                <label className="text-sm font-medium text-gray-700">Password</label>
                                                <input
                                                    required
                                                    type="password"
                                                    value={formData.password}
                                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                    className="w-full px-3 py-2 border rounded-lg"
                                                    placeholder="Set Password"
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Pilot Specific Fields */}
                                {role === 'pilot' && (
                                    <>
                                        <div className="space-y-4 pt-4 border-t border-gray-100">
                                            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                                <Briefcase size={16} className="text-purple-600" />
                                                Professional Details
                                            </h3>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-sm font-medium text-gray-700">License Number</label>
                                                    <input
                                                        required
                                                        value={formData.licenseNumber}
                                                        onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                                                        className="w-full px-3 py-2 border rounded-lg font-mono"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-sm font-medium text-gray-700">Experience (Years)</label>
                                                    <input
                                                        type="number"
                                                        required
                                                        value={formData.experience}
                                                        onChange={(e) => setFormData({ ...formData, experience: parseInt(e.target.value) })}
                                                        className="w-full px-3 py-2 border rounded-lg"
                                                    />
                                                </div>
                                                <div className="space-y-1.5 sm:col-span-2">
                                                    <label className="text-sm font-medium text-gray-700">Status</label>
                                                    <select
                                                        value={formData.status}
                                                        onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                                                        className="w-full px-3 py-2 border rounded-lg"
                                                    >
                                                        <option value="active">Active</option>
                                                        <option value="inactive">Inactive</option>
                                                        <option value="on-duty">On Duty</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4 pt-4 border-t border-gray-100">
                                            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                                <Phone size={16} className="text-purple-600" />
                                                Additional Contact
                                            </h3>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-sm font-medium text-gray-700">WhatsApp</label>
                                                    <input
                                                        value={formData.whatsappNumber}
                                                        onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                                                        className="w-full px-3 py-2 border rounded-lg"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-sm font-medium text-gray-700">Calling Number</label>
                                                    <input
                                                        value={formData.callingNumber}
                                                        onChange={(e) => setFormData({ ...formData, callingNumber: e.target.value })}
                                                        className="w-full px-3 py-2 border rounded-lg"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}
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
                                form="pilot-form"
                                disabled={saving}
                                className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                            >
                                {saving && <Loader2 className="animate-spin" size={16} />}
                                {editingMember ? 'Save Changes' : (role === 'pilot' ? 'Create Pilot' : 'Create Admin')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
