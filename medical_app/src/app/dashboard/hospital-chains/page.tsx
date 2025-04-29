'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { HospitalChain } from '@/types';
import { isAdmin } from '@/utils/roles';
import { useRouter } from 'next/navigation';

export default function HospitalChainsPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [chains, setChains] = useState<HospitalChain[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingChain, setEditingChain] = useState<HospitalChain | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: ''
    });

    useEffect(() => {
        if (!isAdmin(user)) {
            router.push('/dashboard');
            return;
        }
        fetchChains();
    }, [user, router]);

    const fetchChains = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('hospital_chains')
                .select('*')
                .order('name');

            if (error) throw error;
            setChains(data || []);
        } catch (error) {
            console.error('Error fetching hospital chains:', error);
            setError('Failed to load hospital chains');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        try {
            if (editingChain) {
                const { error } = await supabase
                    .from('hospital_chains')
                    .update({
                        name: formData.name,
                        description: formData.description,
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', editingChain.id);

                if (error) throw error;
            } else {
                const { error } = await supabase
                    .from('hospital_chains')
                    .insert([{
                        name: formData.name,
                        description: formData.description
                    }]);

                if (error) throw error;
            }

            await fetchChains();
            setShowAddModal(false);
            setEditingChain(null);
            setFormData({ name: '', description: '' });
        } catch (error: any) {
            console.error('Error saving hospital chain:', error);
            setError(error.message || 'Failed to save hospital chain');
        }
    };

    const handleEdit = (chain: HospitalChain) => {
        setEditingChain(chain);
        setFormData({
            name: chain.name,
            description: chain.description || ''
        });
        setShowAddModal(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this hospital chain?')) return;

        try {
            const { error } = await supabase
                .from('hospital_chains')
                .delete()
                .eq('id', id);

            if (error) throw error;
            await fetchChains();
        } catch (error: any) {
            console.error('Error deleting hospital chain:', error);
            setError(error.message || 'Failed to delete hospital chain');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold text-gray-900">Hospital Chains</h1>
                <button
                    onClick={() => {
                        setEditingChain(null);
                        setFormData({ name: '', description: '' });
                        setShowAddModal(true);
                    }}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
                >
                    Add Hospital Chain
                </button>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-md mb-6">
                    {error}
                </div>
            )}

            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Name
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Description
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {chains.map((chain) => (
                            <tr key={chain.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {chain.name}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {chain.description}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <button
                                        onClick={() => handleEdit(chain)}
                                        className="text-indigo-600 hover:text-indigo-900 mr-4"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(chain.id)}
                                        className="text-red-600 hover:text-red-900"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showAddModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
                    <div className="bg-white rounded-lg p-8 max-w-md w-full">
                        <h2 className="text-xl font-bold mb-4">
                            {editingChain ? 'Edit Hospital Chain' : 'Add New Hospital Chain'}
                        </h2>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Name
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    required
                                />
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Description
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    rows={3}
                                />
                            </div>
                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowAddModal(false);
                                        setEditingChain(null);
                                        setFormData({ name: '', description: '' });
                                    }}
                                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md mr-2 hover:bg-gray-400"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
                                >
                                    {editingChain ? 'Save Changes' : 'Add Chain'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
} 