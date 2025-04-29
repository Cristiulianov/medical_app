'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    HomeIcon,
    ChartBarIcon,
    UserGroupIcon,
    BuildingOfficeIcon,
    ChatBubbleLeftRightIcon,
    StarIcon,
    CalendarIcon,
    DocumentTextIcon,
} from '@heroicons/react/24/outline';
import { useState, useEffect } from 'react';
import { isAdmin, isDoctor, isClient, getRoleName } from '@/utils/roles';
import { UserRole } from '@/types';

// Definim navigarea pentru fiecare rol
const navigationConfig = {
    client: [
        { name: 'My Forms', href: '/dashboard', icon: HomeIcon },
        { name: 'My Appointments', href: '/dashboard/appointments', icon: CalendarIcon },
        { name: 'Chat with Doctor', href: '/dashboard/chat', icon: ChatBubbleLeftRightIcon },
        { name: 'Give Feedback', href: '/dashboard/feedback', icon: StarIcon },
    ],
    doctor: [
        { name: 'Patient Forms', href: '/dashboard', icon: HomeIcon },
        { name: 'My Appointments', href: '/dashboard/appointments', icon: CalendarIcon },
        { name: 'Statistics', href: '/dashboard/statistics', icon: ChartBarIcon },
        { name: 'Chat', href: '/dashboard/chat', icon: ChatBubbleLeftRightIcon },
        { name: 'Feedback', href: '/dashboard/feedback', icon: StarIcon },
    ],
    admin: [
        { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
        { name: 'Statistics', href: '/dashboard/statistics', icon: ChartBarIcon },
        { name: 'Doctors', href: '/dashboard/doctors', icon: UserGroupIcon },
        { name: 'Clients', href: '/dashboard/clients', icon: UserGroupIcon },
        { name: 'Hospital Chains', href: '/dashboard/hospital-chains', icon: BuildingOfficeIcon },
        { name: 'Hospitals', href: '/dashboard/hospitals', icon: BuildingOfficeIcon },
        { name: 'Appointments', href: '/dashboard/appointments', icon: CalendarIcon },
        { name: 'Feedback', href: '/dashboard/feedback', icon: StarIcon },
    ],
};

interface User {
    id: string;
    email: string;
    full_name?: string;
    role?: string;
}

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const { user, signOut } = useAuth();
    const [isLoading, setIsLoading] = useState(true);
    const pathname = usePathname();

    useEffect(() => {
        if (!user) {
            router.push('/auth/login');
        } else {
            setIsLoading(false);
        }
    }, [user, router]);

    if (isLoading || !user) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    // Obținem navigarea specifică rolului utilizatorului
    const userRole = user.user_metadata?.role as UserRole;
    const userNavigation = userRole ? navigationConfig[userRole] : [];

    const handleSignOut = async () => {
        try {
            await signOut();
            router.push('/auth/login');
        } catch (error) {
            console.error('Error signing out:', error);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="flex h-screen bg-gray-100">
                {/* Sidebar */}
                <div className="hidden md:flex md:flex-shrink-0">
                    <div className="flex flex-col w-64">
                        <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto bg-white border-r">
                            <div className="flex items-center flex-shrink-0 px-4">
                                <h1 className="text-xl font-semibold text-gray-800">
                                    Medical Dashboard
                                </h1>
                            </div>
                            <div className="mt-5 flex-grow flex flex-col">
                                <nav className="flex-1 px-2 space-y-1">
                                    {userNavigation.map((item) => {
                                        const isActive = pathname === item.href;
                                        return (
                                            <Link
                                                key={item.name}
                                                href={item.href}
                                                className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${
                                                    isActive
                                                        ? 'bg-gray-100 text-gray-900'
                                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                                }`}
                                            >
                                                <item.icon
                                                    className={`mr-3 flex-shrink-0 h-6 w-6 ${
                                                        isActive
                                                            ? 'text-gray-500'
                                                            : 'text-gray-400 group-hover:text-gray-500'
                                                    }`}
                                                    aria-hidden="true"
                                                />
                                                {item.name}
                                            </Link>
                                        );
                                    })}
                                </nav>
                            </div>
                            <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
                                <div className="flex items-center">
                                    <div>
                                        <p className="text-sm font-medium text-gray-700">
                                            {user.user_metadata?.full_name || user.email}
                                        </p>
                                        <p className="text-xs font-medium text-gray-500">
                                            {getRoleName(user.user_metadata?.role as UserRole)}
                                        </p>
                                    </div>
                                    <button
                                        onClick={handleSignOut}
                                        className="ml-auto flex-shrink-0 bg-white p-1 text-gray-400 rounded-full hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                    >
                                        <span className="sr-only">Sign out</span>
                                        <svg
                                            className="h-6 w-6"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                                            />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main content */}
                <div className="flex flex-col flex-1 overflow-hidden">
                    <main className="flex-1 relative overflow-y-auto focus:outline-none">
                        <div className="py-6">
                            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                                {children}
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
} 