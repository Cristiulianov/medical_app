'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

const covidFormFields = [
    { id: 'temperature', label: 'Body Temperature (°C)', type: 'number', required: true },
    { id: 'symptoms', label: 'Symptoms', type: 'select', required: true, options: [
        'None',
        'Fever',
        'Cough',
        'Shortness of breath',
        'Loss of taste/smell',
        'Fatigue',
        'Multiple symptoms'
    ]},
    { id: 'contact', label: 'Contact with COVID-19 positive person in last 14 days?', type: 'select', required: true, options: ['Yes', 'No', 'Unknown']},
    { id: 'tested', label: 'Previously tested for COVID-19?', type: 'select', required: true, options: ['Yes - Positive', 'Yes - Negative', 'No']},
    { id: 'vaccination', label: 'Vaccination Status', type: 'select', required: true, options: [
        'Not vaccinated',
        'Partially vaccinated',
        'Fully vaccinated',
        'Fully vaccinated + Booster'
    ]},
    { id: 'notes', label: 'Additional Notes', type: 'text', required: false },
];

export default function CovidFormPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [formData, setFormData] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const { error } = await supabase
                .from('form_submissions')
                .insert([
                    {
                        template_id: 'covid', // Fixed ID for COVID form
                        patient_id: user?.id,
                        data: formData,
                    },
                ]);

            if (error) throw error;
            router.push('/dashboard');
        } catch (error) {
            console.error('Error submitting form:', error);
            setError('Failed to submit form. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (field: string, value: string | number) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    return (
        <div className="max-w-3xl mx-auto">
            <div className="md:grid md:grid-cols-3 md:gap-6">
                <div className="md:col-span-1">
                    <div className="px-4 sm:px-0">
                        <h3 className="text-lg font-medium leading-6 text-gray-900">
                            COVID-19 Assessment Form
                        </h3>
                        <p className="mt-1 text-sm text-gray-600">
                            Please fill out this form accurately to help us assess your COVID-19 status.
                        </p>
                    </div>
                </div>
                <div className="mt-5 md:mt-0 md:col-span-2">
                    <form onSubmit={handleSubmit}>
                        <div className="shadow sm:rounded-md sm:overflow-hidden">
                            <div className="px-4 py-5 bg-white space-y-6 sm:p-6">
                                {error && (
                                    <div className="rounded-md bg-red-50 p-4">
                                        <div className="text-sm text-red-700">{error}</div>
                                    </div>
                                )}

                                {covidFormFields.map((field) => (
                                    <div key={field.id} className="grid grid-cols-3 gap-6">
                                        <div className="col-span-3">
                                            <label
                                                htmlFor={field.id}
                                                className="block text-sm font-medium text-gray-700"
                                            >
                                                {field.label}
                                                {field.required && <span className="text-red-500">*</span>}
                                            </label>
                                            <div className="mt-1">
                                                {field.type === 'select' ? (
                                                    <select
                                                        id={field.id}
                                                        required={field.required}
                                                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                                        value={formData[field.id] || ''}
                                                        onChange={(e) =>
                                                            handleInputChange(field.id, e.target.value)
                                                        }
                                                    >
                                                        <option value="">Select an option</option>
                                                        {field.options?.map((option) => (
                                                            <option key={option} value={option}>
                                                                {option}
                                                            </option>
                                                        ))}
                                                    </select>
                                                ) : field.type === 'number' ? (
                                                    <input
                                                        type="number"
                                                        id={field.id}
                                                        required={field.required}
                                                        step="0.1"
                                                        className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                                        value={formData[field.id] || ''}
                                                        onChange={(e) =>
                                                            handleInputChange(
                                                                field.id,
                                                                parseFloat(e.target.value)
                                                            )
                                                        }
                                                    />
                                                ) : (
                                                    <input
                                                        type="text"
                                                        id={field.id}
                                                        required={field.required}
                                                        className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                                        value={formData[field.id] || ''}
                                                        onChange={(e) =>
                                                            handleInputChange(field.id, e.target.value)
                                                        }
                                                    />
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="px-4 py-3 bg-gray-50 text-right sm:px-6">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
                                        loading ? 'opacity-50 cursor-not-allowed' : ''
                                    }`}
                                >
                                    {loading ? 'Submitting...' : 'Submit'}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
} 