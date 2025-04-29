'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Hospital } from '@/types';
import { isAdmin } from '@/utils/roles';
import { useRouter } from 'next/navigation';

export default function HospitalsPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [hospitals, setHospitals] = useState<Hospital[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchHospitals = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('hospitals')
                .select('*')
                .order('name');

            if (error) throw error;
            setHospitals(data || []);
        } catch (error) {
            console.error('Error fetching hospitals:', error);
            setError('Failed to load hospitals');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!isAdmin(user)) {
            router.push('/dashboard');
            return;
        }
        fetchHospitals();
    }, [user, router]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 text-red-700 p-4 rounded-md">
                {error}
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold text-gray-900">Hospitals</h1>
                <button
                    onClick={() => router.push('/dashboard/hospitals/new')}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
                >
                    Add Hospital
                </button>
            </div>

            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Name
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Address
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Chain
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {hospitals.map((hospital) => (
                            <tr key={hospital.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {hospital.name}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {hospital.address}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {(hospital as any).hospital_chains?.name}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <button
                                        onClick={() => router.push(`/dashboard/hospitals/${hospital.id}/edit`)}
                                        className="text-indigo-600 hover:text-indigo-900 mr-4"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={async () => {
                                            if (confirm('Are you sure you want to delete this hospital?')) {
                                                try {
                                                    const { error } = await supabase
                                                        .from('hospitals')
                                                        .delete()
                                                        .eq('id', hospital.id);
                                                    
                                                    if (error) throw error;
                                                    fetchHospitals();
                                                } catch (error) {
                                                    console.error('Error deleting hospital:', error);
                                                    setError('Failed to delete hospital');
                                                }
                                            }
                                        }}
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
        </div>
    );
} 