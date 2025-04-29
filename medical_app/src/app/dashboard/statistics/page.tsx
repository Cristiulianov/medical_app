'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Statistics } from '@/types';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

export default function StatisticsPage() {
    const { user } = useAuth();
    const [statistics, setStatistics] = useState<Statistics | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchStatistics();
    }, []);

    const fetchStatistics = async () => {
        try {
            // Fetch total patients (clients)
            const { count: totalPatients } = await supabase
                .from('profiles')
                .select('*', { count: 'exact' })
                .eq('role', 'client');

            // Fetch total doctors
            const { count: totalDoctors } = await supabase
                .from('profiles')
                .select('*', { count: 'exact' })
                .eq('role', 'doctor');

            // Fetch total hospitals
            const { count: totalHospitals } = await supabase
                .from('hospitals')
                .select('*', { count: 'exact' });

            // Fetch form submissions grouped by template
            const { data: formSubmissions } = await supabase
                .from('form_submissions')
                .select(`
                    template_id,
                    form_templates (name)
                `);

            // Count submissions by template
            const submissionsByTemplate = formSubmissions?.reduce((acc, curr) => {
                const templateName = curr.form_templates?.name || 'Unknown';
                acc[templateName] = (acc[templateName] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);

            // Fetch appointments by status
            const { data: appointments } = await supabase
                .from('appointments')
                .select('status');

            // Count appointments by status
            const appointmentsByStatus = appointments?.reduce(
                (acc, curr) => {
                    acc[curr.status] = (acc[curr.status] || 0) + 1;
                    return acc;
                },
                {} as Record<string, number>
            );

            // Fetch average rating
            const { data: ratings } = await supabase
                .from('feedback')
                .select('rating');

            const averageRating =
                ratings?.reduce((acc, curr) => acc + curr.rating, 0) /
                    (ratings?.length || 1) || 0;

            setStatistics({
                totalPatients: totalPatients || 0,
                totalDoctors: totalDoctors || 0,
                totalHospitals: totalHospitals || 0,
                formSubmissions: Object.entries(submissionsByTemplate || {}).map(
                    ([name, count]) => ({
                        templateId: name,
                        templateName: name,
                        count,
                    })
                ),
                appointmentsByStatus: appointmentsByStatus || {},
                averageRating,
            });
        } catch (error) {
            console.error('Error fetching statistics:', error);
            setError('Failed to load statistics');
        } finally {
            setLoading(false);
        }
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

    const formSubmissionsData = {
        labels: statistics?.formSubmissions.map((s) => s.templateName) || [],
        datasets: [
            {
                label: 'Form Submissions',
                data: statistics?.formSubmissions.map((s) => s.count) || [],
                backgroundColor: 'rgba(99, 102, 241, 0.5)',
            },
        ],
    };

    const appointmentsData = {
        labels: Object.keys(statistics?.appointmentsByStatus || {}),
        datasets: [
            {
                data: Object.values(statistics?.appointmentsByStatus || {}),
                backgroundColor: [
                    'rgba(99, 102, 241, 0.5)',
                    'rgba(52, 211, 153, 0.5)',
                    'rgba(239, 68, 68, 0.5)',
                    'rgba(245, 158, 11, 0.5)',
                ],
            },
        ],
    };

    return (
        <div className="space-y-8">
            <h2 className="text-2xl font-bold text-gray-900">
                Medical Statistics Dashboard
            </h2>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <svg
                                    className="h-6 w-6 text-gray-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                    />
                                </svg>
                            </div>
                            <div className="ml-5">
                                <p className="text-sm font-medium text-gray-500">
                                    Total Patients
                                </p>
                                <p className="text-lg font-semibold text-gray-900">
                                    {statistics?.totalPatients}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <svg
                                    className="h-6 w-6 text-gray-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                            </div>
                            <div className="ml-5">
                                <p className="text-sm font-medium text-gray-500">
                                    Total Doctors
                                </p>
                                <p className="text-lg font-semibold text-gray-900">
                                    {statistics?.totalDoctors}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <svg
                                    className="h-6 w-6 text-gray-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                                    />
                                </svg>
                            </div>
                            <div className="ml-5">
                                <p className="text-sm font-medium text-gray-500">
                                    Total Hospitals
                                </p>
                                <p className="text-lg font-semibold text-gray-900">
                                    {statistics?.totalHospitals}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <svg
                                    className="h-6 w-6 text-gray-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                                    />
                                </svg>
                            </div>
                            <div className="ml-5">
                                <p className="text-sm font-medium text-gray-500">
                                    Average Rating
                                </p>
                                <p className="text-lg font-semibold text-gray-900">
                                    {statistics?.averageRating.toFixed(1)}/5.0
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                        Form Submissions by Type
                    </h3>
                    <div className="h-64">
                        <Bar
                            data={formSubmissionsData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: {
                                    legend: {
                                        display: false,
                                    },
                                },
                            }}
                        />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                        Appointments by Status
                    </h3>
                    <div className="h-64">
                        <Pie
                            data={appointmentsData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
} 