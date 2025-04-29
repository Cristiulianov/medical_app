'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { StarIcon } from '@heroicons/react/24/solid';
import { StarIcon as StarIconOutline } from '@heroicons/react/24/outline';

interface Feedback {
    id: string;
    user_id: string;
    doctor_id: string;
    rating: number;
    comment: string;
    created_at: string;
    user_name: string;
    doctor_name: string;
}

interface Doctor {
    id: string;
    full_name: string;
    email: string;
}

export default function FeedbackList() {
    const { user } = useAuth();
    const [feedback, setFeedback] = useState<Feedback[]>([]);
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newFeedback, setNewFeedback] = useState({
        doctor_id: '',
        rating: 0,
        comment: ''
    });

    useEffect(() => {
        fetchFeedback();
        fetchDoctors();
    }, []);

    const fetchFeedback = async () => {
        try {
            const { data, error } = await supabase
                .from('feedback')
                .select(`
                    *,
                    users!feedback_user_id_fkey(full_name, email),
                    doctors:users!feedback_doctor_id_fkey(full_name, email)
                `)
                .order('created_at', { ascending: false });

            if (error) throw error;

            const formattedFeedback = data.map(item => ({
                ...item,
                user_name: item.users?.full_name || item.users?.email,
                doctor_name: item.doctors?.full_name || item.doctors?.email
            }));

            setFeedback(formattedFeedback);
        } catch (error) {
            console.error('Error fetching feedback:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchDoctors = async () => {
        try {
            const { data, error } = await supabase
                .from('users')
                .select('id, full_name, email')
                .eq('role', 'doctor');

            if (error) throw error;
            setDoctors(data);
        } catch (error) {
            console.error('Error fetching doctors:', error);
        }
    };

    const handleAddFeedback = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const { error } = await supabase
                .from('feedback')
                .insert([
                    {
                        user_id: user?.id,
                        doctor_id: newFeedback.doctor_id,
                        rating: newFeedback.rating,
                        comment: newFeedback.comment
                    }
                ]);

            if (error) throw error;

            setShowAddModal(false);
            setNewFeedback({ doctor_id: '', rating: 0, comment: '' });
            fetchFeedback();
        } catch (error) {
            console.error('Error adding feedback:', error);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Feedback</h1>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                    Add Feedback
                </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {feedback.map((item) => (
                    <div key={item.id} className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">
                                    {item.doctor_name}
                                </h3>
                                <p className="text-sm text-gray-500">
                                    by {item.user_name}
                                </p>
                            </div>
                            <div className="flex">
                                {[...Array(5)].map((_, index) => (
                                    <StarIcon
                                        key={index}
                                        className={`h-5 w-5 ${
                                            index < item.rating
                                                ? 'text-yellow-400'
                                                : 'text-gray-200'
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>
                        <p className="text-gray-600">{item.comment}</p>
                        <p className="text-sm text-gray-400 mt-4">
                            {new Date(item.created_at).toLocaleDateString()}
                        </p>
                    </div>
                ))}
            </div>

            {showAddModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center">
                    <div className="bg-white rounded-lg p-8 max-w-md w-full">
                        <h2 className="text-xl font-bold mb-4">Add New Feedback</h2>
                        <form onSubmit={handleAddFeedback}>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Doctor
                                </label>
                                <select
                                    value={newFeedback.doctor_id}
                                    onChange={(e) => setNewFeedback({ ...newFeedback, doctor_id: e.target.value })}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    required
                                >
                                    <option value="">Select a doctor</option>
                                    {doctors.map((doctor) => (
                                        <option key={doctor.id} value={doctor.id}>
                                            {doctor.full_name || doctor.email}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Rating
                                </label>
                                <div className="flex space-x-1">
                                    {[1, 2, 3, 4, 5].map((rating) => (
                                        <button
                                            key={rating}
                                            type="button"
                                            onClick={() => setNewFeedback({ ...newFeedback, rating })}
                                            className="focus:outline-none"
                                        >
                                            {rating <= newFeedback.rating ? (
                                                <StarIcon className="h-8 w-8 text-yellow-400" />
                                            ) : (
                                                <StarIconOutline className="h-8 w-8 text-gray-300 hover:text-yellow-400" />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Comment
                                </label>
                                <textarea
                                    value={newFeedback.comment}
                                    onChange={(e) => setNewFeedback({ ...newFeedback, comment: e.target.value })}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    rows={4}
                                    required
                                />
                            </div>
                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md mr-2 hover:bg-gray-400"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
                                >
                                    Submit Feedback
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
} 