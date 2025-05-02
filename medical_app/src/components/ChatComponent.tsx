'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface Message {
    id: string;
    content: string;
    created_at: string;
    sender_id: string;
    receiver_id: string;
    read: boolean;
}

interface ChatUser {
    id: string;
    email: string;
    full_name: string;
    role: string;
}

export default function ChatComponent() {
    const { user } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [users, setUsers] = useState<ChatUser[]>([]);
    const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null);
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        fetchUsers();
        const subscription = supabase
            .channel('messages')
            .on('postgres_changes', { 
                event: 'INSERT', 
                schema: 'public', 
                table: 'messages' 
            }, payload => {
                const newMessage = payload.new as Message;
                if ((newMessage.sender_id === user?.id && newMessage.receiver_id === selectedUser?.id) ||
                    (newMessage.sender_id === selectedUser?.id && newMessage.receiver_id === user?.id)) {
                    setMessages(prev => [...prev, newMessage]);
                    // Mark message as read if we are the receiver
                    if (newMessage.receiver_id === user?.id) {
                        markMessageAsRead(newMessage.id);
                    }
                }
            })
            .subscribe();

        return () => {
            subscription.unsubscribe();
        };
    }, [selectedUser, user?.id]);

    useEffect(() => {
        if (selectedUser) {
            fetchMessages();
        }
    }, [selectedUser]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchUsers = async () => {
        try {
            const { data: usersData, error } = await supabase
                .from('users')
                .select('id, email, full_name, role')
                .neq('id', user?.id);

            if (error) throw error;
            setUsers(usersData || []);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMessages = async () => {
        if (!selectedUser) return;

        try {
            const { data, error } = await supabase
                .from('messages')
                .select('*')
                .or(`and(sender_id.eq.${user?.id},receiver_id.eq.${selectedUser.id}),and(sender_id.eq.${selectedUser.id},receiver_id.eq.${user?.id})`)
                .order('created_at', { ascending: true });

            if (error) throw error;
            
            // Mark all unread messages as read
            const unreadMessages = data?.filter(msg => 
                msg.receiver_id === user?.id && !msg.read
            ) || [];
            
            if (unreadMessages.length > 0) {
                unreadMessages.forEach(msg => markMessageAsRead(msg.id));
            }

            setMessages(data || []);
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };

    const markMessageAsRead = async (messageId: string) => {
        try {
            const { error } = await supabase
                .from('messages')
                .update({ read: true })
                .eq('id', messageId);

            if (error) throw error;
        } catch (error) {
            console.error('Error marking message as read:', error);
        }
    };

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedUser) return;

        try {
            const { error } = await supabase
                .from('messages')
                .insert([
                    {
                        content: newMessage.trim(),
                        sender_id: user?.id,
                        receiver_id: selectedUser.id,
                        read: false
                    }
                ]);

            if (error) throw error;
            setNewMessage('');
        } catch (error) {
            console.error('Error sending message:', error);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-100 border-t-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="flex h-[calc(100vh-12rem)] bg-white/80 backdrop-blur-xl rounded-2xl overflow-hidden shadow-xl">
            {/* Users list */}
            <div className="w-1/4 bg-white/90 border-r border-gray-100 overflow-y-auto">
                <div className="p-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Conversations</h2>
                    <div className="space-y-2">
                        {users.map((chatUser) => (
                            <button
                                key={chatUser.id}
                                onClick={() => setSelectedUser(chatUser)}
                                className={`w-full text-left p-4 rounded-xl transition-all duration-200 ${
                                    selectedUser?.id === chatUser.id
                                        ? 'bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100'
                                        : 'hover:bg-gray-50 border border-transparent'
                                }`}
                            >
                                <div className="flex items-center space-x-3">
                                    <div className="flex-shrink-0">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                            selectedUser?.id === chatUser.id
                                                ? 'bg-gradient-to-r from-indigo-600 to-purple-600'
                                                : 'bg-gray-200'
                                        }`}>
                                            <span className="text-white font-medium">
                                                {(chatUser.full_name || chatUser.email).charAt(0).toUpperCase()}
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <div className={`font-semibold ${
                                            selectedUser?.id === chatUser.id ? 'text-indigo-600' : 'text-gray-800'
                                        }`}>
                                            {chatUser.full_name || chatUser.email}
                                        </div>
                                        <div className="text-sm text-gray-500 capitalize">{chatUser.role}</div>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Chat area */}
            <div className="flex-1 flex flex-col bg-gray-50">
                {selectedUser ? (
                    <>
                        {/* Chat header */}
                        <div className="p-6 border-b border-gray-100 bg-white/90 backdrop-blur-sm">
                            <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center justify-center">
                                    <span className="text-white font-medium">
                                        {(selectedUser.full_name || selectedUser.email).charAt(0).toUpperCase()}
                                    </span>
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-800">
                                        {selectedUser.full_name || selectedUser.email}
                                    </h3>
                                    <p className="text-sm text-gray-500 capitalize">{selectedUser.role}</p>
                                </div>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4">
                            {messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={`flex ${message.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-[70%] rounded-2xl p-4 shadow-sm ${
                                            message.sender_id === user?.id
                                                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white'
                                                : 'bg-white text-gray-800'
                                        }`}
                                    >
                                        <p className="text-sm">{message.content}</p>
                                        <div className={`flex items-center justify-end mt-2 text-xs ${
                                            message.sender_id === user?.id ? 'text-indigo-100' : 'text-gray-400'
                                        }`}>
                                            <span>{new Date(message.created_at).toLocaleTimeString()}</span>
                                            {message.sender_id === user?.id && (
                                                <span className="ml-2">
                                                    {message.read ? '✓✓' : '✓'}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Message input */}
                        <form onSubmit={sendMessage} className="p-6 bg-white/90 border-t border-gray-100">
                            <div className="flex space-x-4">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type a message..."
                                    className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 placeholder-gray-400
                                             focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
                                             hover:border-gray-300 transition-all duration-200"
                                />
                                <button
                                    type="submit"
                                    disabled={!newMessage.trim()}
                                    className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl
                                             hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 
                                             focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-all duration-200
                                             font-medium"
                                >
                                    Send
                                </button>
                            </div>
                        </form>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                        <div className="w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full flex items-center justify-center mb-4">
                            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">No Conversation Selected</h3>
                        <p className="text-gray-500">Choose a conversation from the list to start chatting</p>
                    </div>
                )}
            </div>
        </div>
    );
} 