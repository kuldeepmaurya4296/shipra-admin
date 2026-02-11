'use client';

import { useState, useEffect } from 'react';
import {
    Users,
    Key,
    User,
    Shield,
    CheckCircle,
    XCircle,
    Save,
    LogOut,
    RefreshCw,
    Eye,
    EyeOff,
    Upload,
    Trash2
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface AdminProfile {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    profileImage: string;
    aadharNumber: string;
    aadharImage: string;
    panNumber: string;
    panImage: string;
    dateOfBirth: string;
    gender: string;
    bloodGroup: string;
    whatsappNumber: string;
    callingNumber: string;
    emergencyContact: string;
    emergencyContactName: string;
    currentAddress: string;
    permanentAddress: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    designation: string;
    department: string;
    employeeId: string;
    joiningDate: string;
    isActive: boolean;
    isVerified: boolean;
    isRoot: boolean;
    needsSeed: boolean;
}

const emptyProfile: AdminProfile = {
    id: '', name: '', email: '', phone: '', role: '', profileImage: '',
    aadharNumber: '', aadharImage: '', panNumber: '', panImage: '',
    dateOfBirth: '', gender: '', bloodGroup: '', whatsappNumber: '',
    callingNumber: '', emergencyContact: '', emergencyContactName: '',
    currentAddress: '', permanentAddress: '', city: '', state: '',
    pincode: '', country: 'India', designation: '', department: '',
    employeeId: '', joiningDate: '', isActive: true, isVerified: false,
    isRoot: false, needsSeed: false
};

export default function SettingsPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('profile');
    const [profileSection, setProfileSection] = useState('basic');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const [profile, setProfile] = useState<AdminProfile>(emptyProfile);

    // Password Update State
    const [passwords, setPasswords] = useState({ new: '', confirm: '' });
    const [showNewPass, setShowNewPass] = useState(false);
    const [showConfirmPass, setShowConfirmPass] = useState(false);

    // New Admin State
    const [newAdmin, setNewAdmin] = useState({
        name: '', email: '', password: '', phone: '', role: 'admin',
        designation: '', department: ''
    });

    // Admin List
    const [admins, setAdmins] = useState<any[]>([]);

    useEffect(() => {
        initializeProfile();
        fetchAdmins();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const initializeProfile = async () => {
        setLoading(true);
        const storedId = localStorage.getItem('admin_id');
        const storedEmail = localStorage.getItem('admin_email') || '';
        const storedName = localStorage.getItem('admin_name') || '';
        const isRoot = localStorage.getItem('admin_is_root') === 'true';

        // Case 1: Valid DB admin ID
        if (storedId && storedId !== 'root-admin') {
            try {
                const res = await fetch(`/api/admins/${storedId}`);
                const data = await res.json();
                if (data.success) {
                    mapApiToProfile(data.data, storedId);
                    setLoading(false);
                    return;
                }
            } catch (e) {
                console.error('Failed to fetch admin by ID');
            }
        }

        // Case 2: Try to find by email in admins collection
        if (storedEmail) {
            try {
                const res = await fetch(`/api/admins?search=${encodeURIComponent(storedEmail)}&limit=1`);
                const data = await res.json();
                if (data.success && data.data.admins && data.data.admins.length > 0) {
                    const dbAdmin = data.data.admins[0];
                    if (dbAdmin.email === storedEmail) {
                        localStorage.setItem('admin_id', dbAdmin._id);
                        localStorage.setItem('admin_name', dbAdmin.name);
                        localStorage.setItem('admin_is_root', dbAdmin.role === 'super_admin' ? 'true' : 'false');
                        mapApiToProfile(dbAdmin, dbAdmin._id);
                        setLoading(false);
                        return;
                    }
                }
            } catch (e) {
                console.error('Failed to search admin by email');
            }
        }

        // Case 3: Root admin (env vars only, not yet seeded)
        setProfile({
            ...emptyProfile,
            id: 'root-admin',
            name: storedName || 'Super Admin',
            email: storedEmail,
            role: 'super_admin',
            isRoot: true,
            needsSeed: true
        });
        setLoading(false);
    };

    const mapApiToProfile = (data: any, id: string) => {
        setProfile({
            id,
            name: data.name || '',
            email: data.email || '',
            phone: data.phone || '',
            role: data.role || 'admin',
            profileImage: data.profileImage || '',
            aadharNumber: data.aadharNumber || '',
            aadharImage: data.aadharImage || '',
            panNumber: data.panNumber || '',
            panImage: data.panImage || '',
            dateOfBirth: data.dateOfBirth ? data.dateOfBirth.split('T')[0] : '',
            gender: data.gender || '',
            bloodGroup: data.bloodGroup || '',
            whatsappNumber: data.whatsappNumber || '',
            callingNumber: data.callingNumber || '',
            emergencyContact: data.emergencyContact || '',
            emergencyContactName: data.emergencyContactName || '',
            currentAddress: data.currentAddress || '',
            permanentAddress: data.permanentAddress || '',
            city: data.city || '',
            state: data.state || '',
            pincode: data.pincode || '',
            country: data.country || 'India',
            designation: data.designation || '',
            department: data.department || '',
            employeeId: data.employeeId || '',
            joiningDate: data.joiningDate ? data.joiningDate.split('T')[0] : '',
            isActive: data.isActive ?? true,
            isVerified: data.isVerified ?? false,
            isRoot: data.role === 'super_admin',
            needsSeed: false
        });
    };

    const fetchAdmins = async () => {
        try {
            const res = await fetch('/api/admins');
            const data = await res.json();
            if (data.success) {
                setAdmins(data.data.admins || []);
            }
        } catch (error) {
            console.error('Failed to fetch admins');
        }
    };

    const showMessage = (type: 'success' | 'error', text: string) => {
        setMessage({ type, text });
        setTimeout(() => setMessage(null), 4000);
    };

    const handleSeedAdmin = async () => {
        setSaving(true);
        try {
            const res = await fetch('/api/admin/seed');
            const data = await res.json();
            if (data.success) {
                showMessage('success', data.message);
                localStorage.setItem('admin_id', data.data.id);
                localStorage.setItem('admin_is_root', 'true');
                // Re-initialize
                setTimeout(() => initializeProfile(), 1000);
                fetchAdmins();
            } else {
                showMessage('error', data.message || 'Seed failed');
            }
        } catch (error) {
            showMessage('error', 'Network error during seed');
        }
        setSaving(false);
    };

    const handleUpdateProfile = async () => {
        if (!profile.id || profile.id === 'root-admin') {
            showMessage('error', 'Please seed admin to database first.');
            return;
        }

        setSaving(true);
        try {
            const updateData: any = {
                name: profile.name,
                phone: profile.phone,
                profileImage: profile.profileImage,
                aadharNumber: profile.aadharNumber,
                panNumber: profile.panNumber,
                gender: profile.gender,
                bloodGroup: profile.bloodGroup,
                whatsappNumber: profile.whatsappNumber,
                callingNumber: profile.callingNumber,
                emergencyContact: profile.emergencyContact,
                emergencyContactName: profile.emergencyContactName,
                currentAddress: profile.currentAddress,
                permanentAddress: profile.permanentAddress,
                city: profile.city,
                state: profile.state,
                pincode: profile.pincode,
                country: profile.country,
                designation: profile.designation,
                department: profile.department,
                employeeId: profile.employeeId,
            };

            if (profile.dateOfBirth) updateData.dateOfBirth = profile.dateOfBirth;
            if (profile.joiningDate) updateData.joiningDate = profile.joiningDate;

            const res = await fetch(`/api/admins/${profile.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updateData)
            });
            const data = await res.json();
            if (data.success) {
                showMessage('success', 'Profile updated successfully!');
                localStorage.setItem('admin_name', profile.name);
            } else {
                showMessage('error', data.message || 'Update failed');
            }
        } catch (error) {
            showMessage('error', 'Network error');
        }
        setSaving(false);
    };

    const handleUpdatePassword = async () => {
        if (!profile.id || profile.id === 'root-admin') {
            showMessage('error', 'Please seed admin to database first.');
            return;
        }
        if (!passwords.new) {
            showMessage('error', 'Please enter a new password');
            return;
        }
        if (passwords.new.length < 6) {
            showMessage('error', 'Password must be at least 6 characters');
            return;
        }
        if (passwords.new !== passwords.confirm) {
            showMessage('error', 'Passwords do not match');
            return;
        }

        setSaving(true);
        try {
            const res = await fetch(`/api/admins/${profile.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: passwords.new })
            });
            const data = await res.json();
            if (data.success) {
                showMessage('success', 'Password updated successfully!');
                setPasswords({ new: '', confirm: '' });
            } else {
                showMessage('error', data.message || 'Update failed');
            }
        } catch (error) {
            showMessage('error', 'Network error');
        }
        setSaving(false);
    };

    const handleCreateAdmin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newAdmin.name || !newAdmin.email || !newAdmin.password) {
            showMessage('error', 'Name, Email, and Password are required');
            return;
        }
        setSaving(true);
        try {
            const res = await fetch('/api/admins', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newAdmin)
            });
            const data = await res.json();
            if (data.success) {
                showMessage('success', 'Admin created successfully!');
                setNewAdmin({ name: '', email: '', password: '', phone: '', role: 'admin', designation: '', department: '' });
                fetchAdmins();
            } else {
                showMessage('error', data.message || 'Creation failed');
            }
        } catch (error) {
            showMessage('error', 'Network error');
        }
        setSaving(false);
    };

    const handleDeleteAdmin = async (id: string, name: string) => {
        if (!confirm(`Are you sure you want to delete admin "${name}"?`)) return;
        try {
            const res = await fetch(`/api/admins/${id}`, { method: 'DELETE' });
            const data = await res.json();
            if (data.success) {
                showMessage('success', 'Admin deleted');
                fetchAdmins();
            } else {
                showMessage('error', data.message || 'Delete failed');
            }
        } catch (error) {
            showMessage('error', 'Network error');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_email');
        localStorage.removeItem('admin_name');
        localStorage.removeItem('admin_role');
        localStorage.removeItem('admin_id');
        localStorage.removeItem('admin_is_root');
        router.push('/');
    };

    const canEdit = profile.id !== '' && profile.id !== 'root-admin' && !profile.needsSeed;

    // --- Input helper ---
    const InputField = ({ label, value, field, type = 'text', disabled = false, placeholder = '', span2 = false }: {
        label: string; value: string; field: string; type?: string; disabled?: boolean; placeholder?: string; span2?: boolean;
    }) => (
        <div className={`space-y-1.5 ${span2 ? 'md:col-span-2' : ''}`}>
            <label className="text-sm font-medium text-gray-700">{label}</label>
            <input
                type={type}
                value={value}
                onChange={(e) => setProfile({ ...profile, [field]: e.target.value })}
                disabled={disabled || !canEdit}
                placeholder={placeholder}
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm disabled:bg-gray-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
            />
        </div>
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
            </div>
        );
    }

    const profileSections = [
        { key: 'basic', label: 'Basic Info' },
        { key: 'identity', label: 'ID Documents' },
        { key: 'contact', label: 'Contact & Address' },
        { key: 'professional', label: 'Professional' },
        { key: 'password', label: 'Password' },
    ];

    return (
        <div className="space-y-6 pb-10">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                    <p className="text-sm text-gray-500">Manage your profile and admin accounts.</p>
                </div>
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                >
                    <LogOut size={16} /> Logout
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Sidebar */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden sticky top-6">
                        <nav className="flex flex-col p-2 space-y-1">
                            <button
                                onClick={() => setActiveTab('profile')}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'profile'
                                    ? 'bg-purple-50 text-purple-700' : 'text-gray-600 hover:bg-gray-50'}`}
                            >
                                <User size={18} /> My Profile
                            </button>
                            <button
                                onClick={() => setActiveTab('admins')}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'admins'
                                    ? 'bg-purple-50 text-purple-700' : 'text-gray-600 hover:bg-gray-50'}`}
                            >
                                <Users size={18} /> Manage Admins
                            </button>
                        </nav>
                    </div>
                </div>

                {/* Main Content */}
                <div className="lg:col-span-3 space-y-6">
                    {/* Toast */}
                    {message && (
                        <div className={`fixed bottom-8 right-8 z-[100] flex items-center gap-3 px-6 py-4 rounded-lg shadow-xl border ${message.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                            {message.type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
                            <span className="font-medium text-sm">{message.text}</span>
                        </div>
                    )}

                    {/* ===== PROFILE TAB ===== */}
                    {activeTab === 'profile' && (
                        <div className="space-y-6">

                            {/* Seed Notice */}
                            {profile.needsSeed && (
                                <div className="bg-amber-50 border border-amber-200 text-amber-800 p-5 rounded-xl flex items-start gap-4">
                                    <Shield size={22} className="mt-0.5 flex-shrink-0" />
                                    <div className="flex-1">
                                        <p className="font-semibold text-sm">Admin account not in database yet</p>
                                        <p className="text-xs mt-1">Your account exists only as environment variables. Click below to create it in the <strong>admins</strong> collection for full editing capabilities.</p>
                                        <button
                                            onClick={handleSeedAdmin}
                                            disabled={saving}
                                            className="mt-3 px-4 py-2 text-sm font-medium bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 transition-colors"
                                        >
                                            {saving ? 'Seeding...' : 'Seed Admin to Database'}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Profile Header Card */}
                            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                                <div className="bg-gradient-to-r from-purple-600 to-indigo-600 h-24 relative">
                                    <div className="absolute -bottom-10 left-6">
                                        <div className="w-20 h-20 rounded-xl bg-white shadow-lg flex items-center justify-center text-purple-600 text-2xl font-bold border-4 border-white">
                                            {profile.profileImage ? (
                                                <img src={profile.profileImage} alt="" className="w-full h-full rounded-lg object-cover" />
                                            ) : (
                                                (profile.name || 'A').charAt(0).toUpperCase()
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="pt-14 pb-4 px-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="font-semibold text-gray-900 text-lg">{profile.name}</h3>
                                            <p className="text-sm text-gray-500">{profile.email}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${profile.role === 'super_admin' ? 'bg-amber-100 text-amber-800' : profile.role === 'moderator' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>
                                                {profile.role === 'super_admin' ? 'Super Admin' : profile.role === 'moderator' ? 'Moderator' : 'Admin'}
                                            </span>
                                            {canEdit && (
                                                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">DB Synced</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Profile Section Tabs */}
                            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                                <div className="border-b border-gray-200 px-6">
                                    <div className="flex gap-1 overflow-x-auto py-2">
                                        {profileSections.map(sec => (
                                            <button
                                                key={sec.key}
                                                onClick={() => setProfileSection(sec.key)}
                                                className={`px-4 py-2.5 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${profileSection === sec.key
                                                    ? 'bg-purple-50 text-purple-700'
                                                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                                            >
                                                {sec.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="p-6">
                                    {/* Basic Info */}
                                    {profileSection === 'basic' && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            <InputField label="Full Name" value={profile.name} field="name" placeholder="Enter full name" />
                                            <InputField label="Email" value={profile.email} field="email" disabled placeholder="Email cannot be changed" />
                                            <InputField label="Phone" value={profile.phone} field="phone" placeholder="+91 XXXXX XXXXX" />
                                            <div className="space-y-1.5">
                                                <label className="text-sm font-medium text-gray-700">Gender</label>
                                                <select
                                                    value={profile.gender}
                                                    onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                                                    disabled={!canEdit}
                                                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm disabled:bg-gray-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                                                >
                                                    <option value="">Select Gender</option>
                                                    <option value="male">Male</option>
                                                    <option value="female">Female</option>
                                                    <option value="other">Other</option>
                                                </select>
                                            </div>
                                            <InputField label="Date of Birth" value={profile.dateOfBirth} field="dateOfBirth" type="date" />
                                            <InputField label="Blood Group" value={profile.bloodGroup} field="bloodGroup" placeholder="e.g. O+" />
                                            <InputField label="Profile Image URL" value={profile.profileImage} field="profileImage" placeholder="https://..." span2 />
                                        </div>
                                    )}

                                    {/* Identity Documents */}
                                    {profileSection === 'identity' && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            <InputField label="Aadhar Number" value={profile.aadharNumber} field="aadharNumber" placeholder="XXXX XXXX XXXX" />
                                            <InputField label="Aadhar Image URL" value={profile.aadharImage} field="aadharImage" placeholder="https://..." />
                                            <InputField label="PAN Number" value={profile.panNumber} field="panNumber" placeholder="ABCDE1234F" />
                                            <InputField label="PAN Image URL" value={profile.panImage} field="panImage" placeholder="https://..." />
                                        </div>
                                    )}

                                    {/* Contact & Address */}
                                    {profileSection === 'contact' && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            <InputField label="WhatsApp Number" value={profile.whatsappNumber} field="whatsappNumber" placeholder="+91 XXXXX XXXXX" />
                                            <InputField label="Calling Number" value={profile.callingNumber} field="callingNumber" placeholder="+91 XXXXX XXXXX" />
                                            <InputField label="Emergency Contact Name" value={profile.emergencyContactName} field="emergencyContactName" placeholder="Contact person name" />
                                            <InputField label="Emergency Contact Number" value={profile.emergencyContact} field="emergencyContact" placeholder="+91 XXXXX XXXXX" />
                                            <InputField label="Current Address" value={profile.currentAddress} field="currentAddress" placeholder="Current address" span2 />
                                            <InputField label="Permanent Address" value={profile.permanentAddress} field="permanentAddress" placeholder="Permanent address" span2 />
                                            <InputField label="City" value={profile.city} field="city" placeholder="City" />
                                            <InputField label="State" value={profile.state} field="state" placeholder="State" />
                                            <InputField label="Pincode" value={profile.pincode} field="pincode" placeholder="PIN code" />
                                            <InputField label="Country" value={profile.country} field="country" placeholder="Country" />
                                        </div>
                                    )}

                                    {/* Professional */}
                                    {profileSection === 'professional' && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            <InputField label="Designation" value={profile.designation} field="designation" placeholder="e.g. System Administrator" />
                                            <InputField label="Department" value={profile.department} field="department" placeholder="e.g. Administration" />
                                            <InputField label="Employee ID" value={profile.employeeId} field="employeeId" placeholder="EMP-001" />
                                            <InputField label="Joining Date" value={profile.joiningDate} field="joiningDate" type="date" />
                                        </div>
                                    )}

                                    {/* Password */}
                                    {profileSection === 'password' && (
                                        <div className="max-w-md space-y-5">
                                            {canEdit ? (
                                                <>
                                                    <div className="space-y-1.5">
                                                        <label className="text-sm font-medium text-gray-700">New Password</label>
                                                        <div className="relative">
                                                            <input
                                                                type={showNewPass ? 'text' : 'password'}
                                                                value={passwords.new}
                                                                onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                                                                placeholder="Min 6 characters"
                                                                className="w-full px-3 py-2 pr-10 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                                                            />
                                                            <button type="button" onClick={() => setShowNewPass(!showNewPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                                                                {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <label className="text-sm font-medium text-gray-700">Confirm Password</label>
                                                        <div className="relative">
                                                            <input
                                                                type={showConfirmPass ? 'text' : 'password'}
                                                                value={passwords.confirm}
                                                                onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                                                                placeholder="Re-enter password"
                                                                className="w-full px-3 py-2 pr-10 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                                                            />
                                                            <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                                                                {showConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={handleUpdatePassword}
                                                        disabled={saving}
                                                        className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors"
                                                    >
                                                        {saving ? 'Updating...' : 'Update Password'}
                                                    </button>
                                                </>
                                            ) : (
                                                <div className="text-sm text-gray-500 bg-gray-50 p-4 rounded-lg">
                                                    Seed admin to database to enable password changes.
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Save Button (for non-password sections) */}
                                    {profileSection !== 'password' && canEdit && (
                                        <div className="flex justify-end mt-6 pt-6 border-t border-gray-100">
                                            <button
                                                onClick={handleUpdateProfile}
                                                disabled={saving}
                                                className="px-6 py-2.5 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors shadow-sm flex items-center gap-2"
                                            >
                                                <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ===== MANAGE ADMINS TAB ===== */}
                    {activeTab === 'admins' && (
                        <div className="space-y-6">
                            {/* Create Admin */}
                            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200 bg-purple-50">
                                    <h2 className="text-lg font-semibold text-purple-900">Create New Admin</h2>
                                    <p className="text-sm text-purple-700">Add a new administrator to the system.</p>
                                </div>
                                <div className="p-6">
                                    <form onSubmit={handleCreateAdmin} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Full Name *</label>
                                            <input type="text" required value={newAdmin.name} onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                                                placeholder="Admin name" className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Email Address *</label>
                                            <input type="email" required value={newAdmin.email} onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                                                placeholder="admin@example.com" className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Password *</label>
                                            <input type="password" required value={newAdmin.password} onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                                                placeholder="Min 6 characters" className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Phone</label>
                                            <input type="text" value={newAdmin.phone} onChange={(e) => setNewAdmin({ ...newAdmin, phone: e.target.value })}
                                                placeholder="+91 XXXXX XXXXX" className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Role</label>
                                            <select value={newAdmin.role} onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20">
                                                <option value="admin">Admin</option>
                                                <option value="moderator">Moderator</option>
                                                <option value="super_admin">Super Admin</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Designation</label>
                                            <input type="text" value={newAdmin.designation} onChange={(e) => setNewAdmin({ ...newAdmin, designation: e.target.value })}
                                                placeholder="e.g. Operations Manager" className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
                                        </div>
                                        <div className="md:col-span-2 flex justify-end">
                                            <button type="submit" disabled={saving}
                                                className="px-6 py-2.5 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors shadow-sm flex items-center gap-2">
                                                <Key size={16} /> {saving ? 'Creating...' : 'Create Admin'}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>

                            {/* Admin List */}
                            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-lg font-semibold text-gray-900">All Admins</h2>
                                        <p className="text-sm text-gray-500">{admins.length} admin{admins.length !== 1 ? 's' : ''} in database</p>
                                    </div>
                                    <button onClick={fetchAdmins} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors" title="Refresh">
                                        <RefreshCw size={16} />
                                    </button>
                                </div>
                                <div className="divide-y divide-gray-100">
                                    {admins.length === 0 ? (
                                        <div className="p-8 text-center">
                                            <Users size={40} className="mx-auto text-gray-300 mb-3" />
                                            <p className="text-gray-500 text-sm">No admins in database yet.</p>
                                            <p className="text-gray-400 text-xs mt-1">Seed your env admin or create a new one above.</p>
                                        </div>
                                    ) : (
                                        admins.map((admin) => (
                                            <div key={admin._id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-100 to-indigo-100 flex items-center justify-center text-purple-600 font-bold text-sm border border-purple-200">
                                                        {admin.profileImage ? (
                                                            <img src={admin.profileImage} alt="" className="w-full h-full rounded-xl object-cover" />
                                                        ) : (
                                                            (admin.name || 'A').charAt(0).toUpperCase()
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900 text-sm">{admin.name}</p>
                                                        <p className="text-xs text-gray-500">{admin.email}</p>
                                                        {admin.designation && <p className="text-xs text-gray-400">{admin.designation}</p>}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    {admin.email === profile.email && (
                                                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-600">You</span>
                                                    )}
                                                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${admin.role === 'super_admin' ? 'bg-amber-100 text-amber-800' : admin.role === 'moderator' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>
                                                        {admin.role === 'super_admin' ? 'Super Admin' : admin.role === 'moderator' ? 'Moderator' : 'Admin'}
                                                    </span>
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${admin.isActive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                                        {admin.isActive ? 'Active' : 'Inactive'}
                                                    </span>
                                                    {admin.email !== profile.email && (
                                                        <button
                                                            onClick={() => handleDeleteAdmin(admin._id, admin.name)}
                                                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                            title="Delete admin"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
