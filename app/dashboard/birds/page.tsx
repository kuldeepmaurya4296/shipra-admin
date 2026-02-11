'use client';

import { useEffect, useState, useCallback } from 'react';
import {
    Plus,
    Edit2,
    Trash2,
    X,
    Plane,
    Battery,
    Zap,
    MapPin,
    Navigation,
    Loader2,
    CheckCircle,
    AlertTriangle,
    Airplay,
    Cpu,
    Wind,
    Activity
} from 'lucide-react';

interface Bird {
    _id: string;
    name: string;
    model: string;
    capacity: number;
    range: string;
    location: {
        lat: number;
        lng: number;
    };
    status: 'active' | 'maintenance' | 'in-air';
    imageUrl?: string;
}

export default function BirdsPage() {
    const [birds, setBirds] = useState<Bird[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingBird, setEditingBird] = useState<Bird | null>(null);
    const [formData, setFormData] = useState({
        name: '', model: '', capacity: 4, range: '500km', status: 'active',
        location: { lat: 28.7041, lng: 77.1025 }
    });
    const [saving, setSaving] = useState(false);

    const fetchBirds = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/birds');
            const result = await res.json();
            if (result.success) setBirds(result.data || []);
        } catch (error) {
            console.error('Core: Unable to sync with fleet neural network');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBirds();
    }, [fetchBirds]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const url = editingBird ? `/api/birds/${editingBird._id}` : '/api/birds';
            const method = editingBird ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const result = await res.json();
            if (result.success) {
                setShowModal(false);
                fetchBirds();
            }
        } catch (error) {
            console.error('Protocol violation: Fleet update failed');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Permanently decommission this eVTOL unit from active service?')) return;
        try {
            const res = await fetch(`/api/birds/${id}`, { method: 'DELETE' });
            const result = await res.json();
            if (result.success) fetchBirds();
        } catch (error) {
            console.error('Fleet purge failure');
        }
    };

    return (
        <div className="space-y-6 pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Birds Fleet</h1>
                    <p className="text-sm text-gray-500">Manage your eVTOL fleet and maintenance.</p>
                </div>
                <button
                    onClick={() => { setShowModal(true); setEditingBird(null); setFormData({ name: '', model: '', capacity: 4, range: '500km', status: 'active', location: { lat: 28.7041, lng: 77.1025 } }); }}
                    className="inline-flex items-center px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors shadow-sm"
                >
                    <Plus size={18} className="mr-2" /> Add Bird
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="animate-spin text-purple-600" size={32} />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {birds.length === 0 ? (
                        <div className="col-span-full py-12 text-center text-gray-500 bg-white border border-gray-200 rounded-xl">
                            <p>No birds in the fleet yet.</p>
                        </div>
                    ) : (
                        birds.map((bird) => (
                            <div key={bird._id} className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900">{bird.name}</h3>
                                            <p className="text-sm text-gray-500 font-mono">{bird.model}</p>
                                        </div>
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${bird.status === 'active' ? 'bg-green-100 text-green-700' :
                                            bird.status === 'in-air' ? 'bg-purple-100 text-purple-700' :
                                                'bg-red-100 text-red-700'
                                            }`}>
                                            {bird.status.replace('-', ' ')}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mb-6">
                                        <div className="p-3 bg-gray-50 rounded-lg">
                                            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                                                <Zap size={14} /> Range
                                            </div>
                                            <p className="font-semibold text-gray-900">{bird.range}</p>
                                        </div>
                                        <div className="p-3 bg-gray-50 rounded-lg">
                                            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                                                <Navigation size={14} /> Capacity
                                            </div>
                                            <p className="font-semibold text-gray-900">{bird.capacity} PAX</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                        <div className="flex items-center gap-2 text-xs text-gray-500">
                                            <MapPin size={14} />
                                            <span className="font-mono">{bird.location.lat.toFixed(4)}, {bird.location.lng.toFixed(4)}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => {
                                                    setEditingBird(bird);
                                                    setFormData({
                                                        name: bird.name,
                                                        model: bird.model,
                                                        capacity: bird.capacity,
                                                        range: bird.range,
                                                        status: bird.status,
                                                        location: bird.location
                                                    });
                                                    setShowModal(true);
                                                }}
                                                className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(bird._id)}
                                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200 my-8">
                        <div className="flex-none px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50 rounded-t-xl">
                            <h2 className="text-lg font-semibold text-gray-900">
                                {editingBird ? 'Edit Bird' : 'Add New Bird'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            <form id="bird-form" onSubmit={handleSubmit} className="space-y-6">
                                {/* General Information */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                        <Plane size={16} className="text-purple-600" />
                                        General Information
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Name / Callsign</label>
                                            <input
                                                placeholder="e.g. Phoenix 1"
                                                required
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Model</label>
                                            <input
                                                placeholder="eVTOL-GEN2"
                                                required
                                                value={formData.model}
                                                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all font-mono"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Technical Specs */}
                                <div className="space-y-4 pt-4 border-t border-gray-100">
                                    <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                                        <Cpu size={16} className="text-purple-600" />
                                        Technical Specifications
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Capacity (PAX)</label>
                                            <input
                                                type="number"
                                                required
                                                value={formData.capacity}
                                                onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium text-gray-700">Range</label>
                                            <input
                                                placeholder="500km"
                                                required
                                                value={formData.range}
                                                onChange={(e) => setFormData({ ...formData, range: e.target.value })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                                            />
                                        </div>
                                        <div className="space-y-1.5 sm:col-span-2">
                                            <label className="text-sm font-medium text-gray-700">Status</label>
                                            <select
                                                value={formData.status}
                                                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                                            >
                                                <option value="active">Active</option>
                                                <option value="maintenance">Maintenance</option>
                                                <option value="in-air">In Air</option>
                                            </select>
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
                                form="bird-form"
                                disabled={saving}
                                className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                            >
                                {saving && <Loader2 className="animate-spin" size={16} />}
                                {editingBird ? 'Save Changes' : 'Create Bird'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
