'use client';

import { useEffect, useState, useCallback } from 'react';
import {
    Plus,
    Edit2,
    Trash2,
    X,
    MapPin,
    Globe,
    Building2,
    Loader2,
} from 'lucide-react';

interface Vertiport {
    _id: string;
    name: string;
    code: string;
    city: string;
    country: string;
    location: {
        lat: number;
        lng: number;
    };
    active: boolean;
}

export default function VertiportsPage() {
    const [vertiports, setVertiports] = useState<Vertiport[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingVertiport, setEditingVertiport] = useState<Vertiport | null>(null);
    const [formData, setFormData] = useState({
        name: '', code: '', city: '', country: 'India', active: true,
        location: { lat: 28.6139, lng: 77.2090 }
    });
    const [saving, setSaving] = useState(false);

    const fetchVertiports = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/vertiports');
            const result = await res.json();
            if (result.success) setVertiports(result.data || []);
        } catch (error) {
            console.error('Error fetching vertiports:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchVertiports();
    }, [fetchVertiports]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const url = editingVertiport ? `/api/vertiports/${editingVertiport._id}` : '/api/vertiports';
            const method = editingVertiport ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const result = await res.json();
            if (result.success) {
                setShowModal(false);
                fetchVertiports();
            }
        } catch (error) {
            console.error('Error saving vertiport:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this vertiport?')) return;
        try {
            const res = await fetch(`/api/vertiports/${id}`, { method: 'DELETE' });
            const result = await res.json();
            if (result.success) fetchVertiports();
        } catch (error) {
            console.error('Error deleting vertiport:', error);
        }
    };

    return (
        <div className="space-y-6 pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Vertiports</h1>
                    <p className="text-sm text-gray-500">Manage skyports and hubs to sync with mobile app.</p>
                </div>
                <button
                    onClick={() => { setShowModal(true); setEditingVertiport(null); setFormData({ name: '', code: '', city: '', country: 'India', active: true, location: { lat: 28.6139, lng: 77.2090 } }); }}
                    className="inline-flex items-center px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors shadow-sm"
                >
                    <Plus size={18} className="mr-2" /> Add Vertiport
                </button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="animate-spin text-purple-600" size={32} />
                </div>
            ) : vertiports.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Building2 className="text-gray-400" size={32} />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No vertiports found</h3>
                    <p className="text-gray-500 mt-1">Get started by creating a new vertiport.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {vertiports.map((vertiport) => (
                        <div key={vertiport._id} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all group">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 font-bold text-sm">
                                        {vertiport.code.substring(0, 2)}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900">{vertiport.name}</h3>
                                        <div className="text-xs text-gray-500 font-mono">{vertiport.code}</div>
                                    </div>
                                </div>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => {
                                            setEditingVertiport(vertiport);
                                            setFormData({
                                                name: vertiport.name,
                                                code: vertiport.code,
                                                city: vertiport.city,
                                                country: vertiport.country,
                                                active: vertiport.active,
                                                location: vertiport.location
                                            });
                                            setShowModal(true);
                                        }}
                                        className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(vertiport._id)}
                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                                <MapPin size={16} className="text-gray-400" />
                                <span>{vertiport.city}, {vertiport.country}</span>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                <div className="text-xs text-gray-500 font-mono">
                                    {vertiport.location.lat.toFixed(4)}, {vertiport.location.lng.toFixed(4)}
                                </div>
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${vertiport.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                    }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${vertiport.active ? 'bg-green-500' : 'bg-red-500'
                                        }`} />
                                    {vertiport.active ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200 my-8">
                        <div className="flex-none px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50 rounded-t-xl">
                            <h2 className="text-lg font-semibold text-gray-900">
                                {editingVertiport ? 'Edit Vertiport' : 'New Vertiport'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            <form id="vertiport-form" onSubmit={handleSubmit} className="space-y-6">
                                {/* Vertiport Info */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                        <Building2 size={16} className="text-purple-600" />
                                        Vertiport Information
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Vertiport Name</label>
                                            <input
                                                placeholder="e.g. Mumbai Main"
                                                required
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Code</label>
                                            <input
                                                placeholder="MUM-1"
                                                required
                                                value={formData.code}
                                                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm font-mono uppercase"
                                            />
                                        </div>
                                        <div className="space-y-1.5 sm:col-span-2">
                                            <label className="text-sm font-medium text-gray-700">Status</label>
                                            <div className="flex gap-4 pt-1">
                                                <label className="flex items-center gap-2 cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        checked={formData.active}
                                                        onChange={() => setFormData({ ...formData, active: true })}
                                                        className="w-4 h-4 text-purple-600 focus:ring-purple-500 border-gray-300"
                                                    />
                                                    <span className="text-sm text-gray-700">Active</span>
                                                </label>
                                                <label className="flex items-center gap-2 cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        checked={!formData.active}
                                                        onChange={() => setFormData({ ...formData, active: false })}
                                                        className="w-4 h-4 text-purple-600 focus:ring-purple-500 border-gray-300"
                                                    />
                                                    <span className="text-sm text-gray-700">Inactive</span>
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Location Details */}
                                <div className="space-y-4 pt-4 border-t border-gray-100">
                                    <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                        <MapPin size={16} className="text-purple-600" />
                                        Location Details
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">City</label>
                                            <input
                                                placeholder="Mumbai"
                                                required
                                                value={formData.city}
                                                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Country</label>
                                            <input
                                                placeholder="India"
                                                required
                                                value={formData.country}
                                                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Latitude</label>
                                            <input
                                                type="number"
                                                step="any"
                                                required
                                                value={formData.location.lat}
                                                onChange={(e) => setFormData({ ...formData, location: { ...formData.location, lat: parseFloat(e.target.value) } })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Longitude</label>
                                            <input
                                                type="number"
                                                step="any"
                                                required
                                                value={formData.location.lng}
                                                onChange={(e) => setFormData({ ...formData, location: { ...formData.location, lng: parseFloat(e.target.value) } })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-sm"
                                            />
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
                                form="vertiport-form"
                                disabled={saving}
                                className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                            >
                                {saving && <Loader2 className="animate-spin" size={16} />}
                                {editingVertiport ? 'Save Changes' : 'Create Vertiport'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
