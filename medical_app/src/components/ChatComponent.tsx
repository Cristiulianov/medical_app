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
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    return (
        <div className="flex h-[calc(100vh-12rem)] bg-gray-50">
            {/* Users list */}
            <div className="w-1/4 bg-white border-r border-gray-200 overflow-y-auto">
                <div className="p-4">
                    <h2 className="text-lg font-semibold text-gray-700 mb-4">Conversations</h2>
                    <div className="space-y-2">
                        {users.map((chatUser) => (
                            <button
                                key={chatUser.id}
                                onClick={() => setSelectedUser(chatUser)}
                                className={`w-full text-left p-3 rounded-lg transition-colors ${
                                    selectedUser?.id === chatUser.id
                                        ? 'bg-indigo-50 text-indigo-600'
                                        : 'hover:bg-gray-50'
                                }`}
                            >
                                <div className="font-medium">{chatUser.full_name || chatUser.email}</div>
                                <div className="text-sm text-gray-500">{chatUser.role}</div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Chat area */}
            <div className="flex-1 flex flex-col">
                {selectedUser ? (
                    <>
                        {/* Chat header */}
                        <div className="p-4 border-b border-gray-200 bg-white">
                            <h3 className="text-lg font-semibold">
                                {selectedUser.full_name || selectedUser.email}
                            </h3>
                            <p className="text-sm text-gray-500">{selectedUser.role}</p>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={`flex ${message.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-[70%] rounded-lg p-3 ${
                                            message.sender_id === user?.id
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-gray-200 text-gray-900'
                                        }`}
                                    >
                                        <p className="text-sm">{message.content}</p>
                                        <div className="flex items-center justify-between mt-1">
                                            <p className="text-xs opacity-70">
                                                {new Date(message.created_at).toLocaleTimeString()}
                                            </p>
                                            {message.sender_id === user?.id && (
                                                <span className="text-xs ml-2">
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
                        <form onSubmit={sendMessage} className="p-4 bg-white border-t border-gray-200">
                            <div className="flex space-x-4">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type a message..."
                                    className="flex-1 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <button
                                    type="submit"
                                    disabled={!newMessage.trim()}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                                >
                                    Send
                                </button>
                            </div>
                        </form>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-gray-500">
                        Select a conversation to start chatting
                    </div>
                )}
            </div>
        </div>
    );
} 