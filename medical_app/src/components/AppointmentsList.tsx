'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';

interface Appointment {
    id: string;
    patient_id: string;
    doctor_id: string;
    hospital_id: string;
    appointment_date: string;
    status: 'pending' | 'confirmed' | 'cancelled';
    notes: string;
    created_at: string;
    updated_at: string;
    patient_name: string;
    doctor_name: string;
    hospital_name: string;
}

interface Doctor {
    id: string;
    full_name: string;
    email: string;
}

interface Hospital {
    id: string;
    name: string;
}

export default function AppointmentsList() {
    const { user } = useAuth();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [hospitals, setHospitals] = useState<Hospital[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newAppointment, setNewAppointment] = useState({
        doctor_id: '',
        hospital_id: '',
        appointment_date: '',
        notes: ''
    });

    useEffect(() => {
        fetchAppointments();
        fetchDoctors();
        fetchHospitals();
    }, []);

    const fetchAppointments = async () => {
        try {
            const { data, error } = await supabase
                .from('appointments')
                .select(`
                    *,
                    patients:users!appointments_patient_id_fkey(full_name, email),
                    doctors:users!appointments_doctor_id_fkey(full_name, email),
                    hospitals!appointments_hospital_id_fkey(name)
                `)
                .order('appointment_date', { ascending: true });

            if (error) throw error;

            const formattedAppointments = data.map(item => ({
                ...item,
                patient_name: item.patients?.full_name || item.patients?.email,
                doctor_name: item.doctors?.full_name || item.doctors?.email,
                hospital_name: item.hospitals?.name
            }));

            setAppointments(formattedAppointments);
        } catch (error) {
            console.error('Error fetching appointments:', error);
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

    const fetchHospitals = async () => {
        try {
            const { data, error } = await supabase
                .from('hospitals')
                .select('id, name');

            if (error) throw error;
            setHospitals(data);
        } catch (error) {
            console.error('Error fetching hospitals:', error);
        }
    };

    const handleAddAppointment = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const { error } = await supabase
                .from('appointments')
                .insert([
                    {
                        patient_id: user?.id,
                        doctor_id: newAppointment.doctor_id,
                        hospital_id: newAppointment.hospital_id,
                        appointment_date: new Date(newAppointment.appointment_date).toISOString(),
                        notes: newAppointment.notes,
                        status: 'pending'
                    }
                ]);

            if (error) throw error;

            setShowAddModal(false);
            setNewAppointment({ doctor_id: '', hospital_id: '', appointment_date: '', notes: '' });
            fetchAppointments();
        } catch (error) {
            console.error('Error adding appointment:', error);
        }
    };

    const handleStatusChange = async (appointmentId: string, newStatus: 'confirmed' | 'cancelled') => {
        try {
            const { error } = await supabase
                .from('appointments')
                .update({ status: newStatus })
                .eq('id', appointmentId);

            if (error) throw error;
            fetchAppointments();
        } catch (error) {
            console.error('Error updating appointment status:', error);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed':
                return 'bg-green-100 text-green-800';
            case 'cancelled':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-yellow-100 text-yellow-800';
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
                <h1 className="text-2xl font-bold text-gray-900">Appointments</h1>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                    Schedule Appointment
                </button>
            </div>

            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hospital</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {appointments.map((appointment) => (
                            <tr key={appointment.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {appointment.doctor_name}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {appointment.patient_name}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {appointment.hospital_name}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {format(new Date(appointment.appointment_date), 'MMM dd, yyyy HH:mm')}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {appointment.notes}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(appointment.status)}`}>
                                        {appointment.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {appointment.status === 'pending' && (
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => handleStatusChange(appointment.id, 'confirmed')}
                                                className="text-green-600 hover:text-green-900"
                                            >
                                                Confirm
                                            </button>
                                            <button
                                                onClick={() => handleStatusChange(appointment.id, 'cancelled')}
                                                className="text-red-600 hover:text-red-900"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showAddModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center">
                    <div className="bg-white rounded-lg p-8 max-w-md w-full">
                        <h2 className="text-xl font-bold mb-4">Schedule New Appointment</h2>
                        <form onSubmit={handleAddAppointment}>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Doctor
                                </label>
                                <select
                                    value={newAppointment.doctor_id}
                                    onChange={(e) => setNewAppointment({ ...newAppointment, doctor_id: e.target.value })}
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
                                    Hospital
                                </label>
                                <select
                                    value={newAppointment.hospital_id}
                                    onChange={(e) => setNewAppointment({ ...newAppointment, hospital_id: e.target.value })}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    required
                                >
                                    <option value="">Select a hospital</option>
                                    {hospitals.map((hospital) => (
                                        <option key={hospital.id} value={hospital.id}>
                                            {hospital.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Date and Time
                                </label>
                                <input
                                    type="datetime-local"
                                    value={newAppointment.appointment_date}
                                    onChange={(e) => setNewAppointment({ ...newAppointment, appointment_date: e.target.value })}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    min={new Date().toISOString().slice(0, 16)}
                                    required
                                />
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Notes
                                </label>
                                <textarea
                                    value={newAppointment.notes}
                                    onChange={(e) => setNewAppointment({ ...newAppointment, notes: e.target.value })}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    rows={3}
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
                                    Schedule
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
} 