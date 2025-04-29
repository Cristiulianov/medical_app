'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { isAdmin } from '@/utils/roles';

interface HospitalChain {
    id: string;
    name: string;
}

export default function NewHospitalPage() {
    const router = useRouter();
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        chain_id: ''
    });
    const [chains, setChains] = useState<HospitalChain[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!isAdmin(user)) {
            router.push('/dashboard');
            return;
        }
        fetchChains();
    }, [user, router]);

    const fetchChains = async () => {
        try {
            const { data, error } = await supabase
                .from('hospital_chains')
                .select('id, name')
                .order('name');

            if (error) throw error;
            setChains(data || []);
        } catch (error: any) {
            console.error('Error fetching chains:', error);
            setError('Failed to load hospital chains');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const { error } = await supabase
                .from('hospitals')
                .insert([formData]);

            if (error) throw error;
            router.push('/dashboard/hospitals');
        } catch (error: any) {
            console.error('Error saving hospital:', error);
            setError(error.message || 'Failed to save hospital');
        } finally {
            setLoading(false);
        }
    };

    if (!isAdmin(user)) {
        return null;
    }

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-2xl font-semibold text-gray-900 mb-6">Add New Hospital</h1>

                {error && (
                    <div className="bg-red-50 text-red-700 p-4 rounded-md mb-6">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                            Hospital Name
                        </label>
                        <input
                            type="text"
                            id="name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                            Address
                        </label>
                        <textarea
                            id="address"
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            rows={3}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="chain_id" className="block text-sm font-medium text-gray-700">
                            Hospital Chain
                        </label>
                        <select
                            id="chain_id"
                            value={formData.chain_id}
                            onChange={(e) => setFormData({ ...formData, chain_id: e.target.value })}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        >
                            <option value="">Select a chain</option>
                            {chains.map((chain) => (
                                <option key={chain.id} value={chain.id}>
                                    {chain.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex justify-end space-x-4">
                        <button
                            type="button"
                            onClick={() => router.push('/dashboard/hospitals')}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save Hospital'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
} 