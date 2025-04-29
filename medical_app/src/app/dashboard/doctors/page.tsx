'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

interface Doctor {
    id: string;
    email: string;
    user_metadata?: {
        full_name?: string;
        phone?: string;
        hospital_id?: string;
    };
}

export default function DoctorsPage() {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('role', 'doctor');

            if (error) throw error;
            setDoctors(data || []);
        } catch (error) {
            console.error('Error fetching doctors:', error);
            setError('Failed to load doctors');
        } finally {
            setLoading(false);
        }
    };

    const getInitial = (name?: string) => {
        return name ? name[0].toUpperCase() : '?';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-md bg-red-50 p-4">
                <div className="text-sm text-red-700">{error}</div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-2xl font-semibold text-gray-900 mb-6">Doctors</h1>
            
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                    {doctors.map((doctor) => (
                        <li key={doctor.id}>
                            <div className="px-4 py-4 sm:px-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                                                <span className="text-xl text-gray-600">
                                                    {getInitial(doctor.user_metadata?.full_name)}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="ml-4">
                                            <div className="text-sm font-medium text-indigo-600">
                                                {doctor.user_metadata?.full_name || 'No name provided'}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {doctor.email}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center">
                                        {doctor.user_metadata?.phone && (
                                            <div className="text-sm text-gray-500">
                                                {doctor.user_metadata.phone}
                                            </div>
                                        )}
                                        {doctor.user_metadata?.hospital_id && (
                                            <div className="ml-4 text-sm text-gray-500">
                                                Hospital ID: {doctor.user_metadata.hospital_id}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
} 