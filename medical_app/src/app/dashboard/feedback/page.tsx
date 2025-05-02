'use client';

import FeedbackList from '@/components/FeedbackList';
import { useState } from 'react';

export default function FeedbackPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRating, setSelectedRating] = useState('all');
    const [sortBy, setSortBy] = useState('latest');

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            {/* Hero Section - Redus în înălțime */}
            <div className="relative overflow-hidden bg-indigo-600 h-40">
                <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-90"></div>
                </div>
                <div className="relative max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
                            Patient Feedback
                        </h1>
                        <p className="mt-2 text-sm text-indigo-100 sm:text-base">
                            Discover what our patients are saying about their experience
                        </p>
                    </div>
                </div>
            </div>

            {/* Main Content Container - Ajustat spacing */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {/* Stats Cards - Redus spacing */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {/* Card 1 */}
                    <div className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow duration-200">
                        <div className="flex items-center">
                            <div className="p-2 bg-indigo-50 rounded-lg">
                                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm font-medium text-gray-600">Total Reviews</p>
                                <p className="text-xl font-semibold text-indigo-600">2,451</p>
                            </div>
                        </div>
                    </div>

                    {/* Card 2 */}
                    <div className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow duration-200">
                        <div className="flex items-center">
                            <div className="p-2 bg-green-50 rounded-lg">
                                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm font-medium text-gray-600">Average Rating</p>
                                <div className="flex items-center">
                                    <p className="text-xl font-semibold text-green-600">4.8</p>
                                    <div className="ml-2 flex">
                                        {[...Array(5)].map((_, i) => (
                                            <svg key={i} className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                            </svg>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Card 3 */}
                    <div className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow duration-200">
                        <div className="flex items-center">
                            <div className="p-2 bg-purple-50 rounded-lg">
                                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm font-medium text-gray-600">Response Time</p>
                                <p className="text-xl font-semibold text-purple-600">24h</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters Section - Îmbunătățit layout și stilizare */}
                <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                        {/* Search Input */}
                        <div className="lg:col-span-6">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search feedback..."
                                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg
                                             focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
                                             hover:border-gray-300 transition-all duration-200
                                             text-gray-900 placeholder-gray-500 bg-white"
                                />
                                <div className="absolute left-3 top-2.5">
                                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Filter Dropdowns */}
                        <div className="lg:col-span-6 flex flex-col sm:flex-row gap-4">
                            <select
                                value={selectedRating}
                                onChange={(e) => setSelectedRating(e.target.value)}
                                className="flex-1 px-3 py-2.5 text-sm border border-gray-200 rounded-lg
                                         focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
                                         hover:border-gray-300 transition-all duration-200
                                         text-gray-900 bg-white appearance-none cursor-pointer"
                            >
                                <option value="all">All Ratings</option>
                                <option value="5">5 Stars</option>
                                <option value="4">4 Stars</option>
                                <option value="3">3 Stars</option>
                                <option value="2">2 Stars</option>
                                <option value="1">1 Star</option>
                            </select>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="flex-1 px-3 py-2.5 text-sm border border-gray-200 rounded-lg
                                         focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
                                         hover:border-gray-300 transition-all duration-200
                                         text-gray-900 bg-white appearance-none cursor-pointer"
                            >
                                <option value="latest">Latest First</option>
                                <option value="oldest">Oldest First</option>
                                <option value="highest">Highest Rated</option>
                                <option value="lowest">Lowest Rated</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Feedback List Container */}
                <div className="bg-white rounded-xl shadow-sm p-4">
                    <FeedbackList />
                </div>
            </div>
        </div>
    );
} 