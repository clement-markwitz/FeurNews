
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { getConversations } from '../services/api';
import type { Conversation } from '../types/api';
import { Avatar } from 'primereact/avatar';

export default function Conversations() {
    const navigate = useNavigate();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchConversations = async () => {
            try {
                const data = await getConversations();
                setConversations(data);
            } catch (err: any) {
                // Ignore 404 (just empty)
                if (err.message && err.message.includes('404')) {
                    setConversations([]);
                } else {
                    console.error("List error:", err);
                    setError(`Erreur: ${err.message}`);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchConversations();
    }, []);

    const goToDetail = (id: number) => {
        navigate(`/conversations/${id}`);
    };

    return (
        <div className="max-w-2xl mx-auto p-4">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-black mb-1">Messages</h1>
                    <p className="text-gray-500">Vos discussions privées.</p>
                </div>
                <Button
                    icon="pi pi-pencil"
                    label="Nouveau"
                    className="bg-black text-white border-none rounded-full px-6 py-3 font-bold hover:opacity-80 transition-all shadow-md"
                    onClick={() => navigate('/conversations/create')}
                />
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-lg flex items-center gap-2 mb-4">
                    <i className="pi pi-exclamation-circle"></i>
                    {error}
                </div>
            )}

            {loading ? (
                <div className="flex justify-center p-8">
                    <i className="pi pi-spin pi-spinner text-3xl text-gray-400"></i>
                </div>
            ) : conversations.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border border-gray-100 border-dashed">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                        <i className="pi pi-envelope text-2xl text-gray-300"></i>
                    </div>
                    <h3 className="text-lg font-bold text-gray-700 mb-1">Pas de conversation</h3>
                    <p className="text-gray-400 mb-6">Lancez une discussion avec un ami !</p>
                    <Button
                        label="Démarrer une conversation"
                        text
                        className="text-[#e63946] font-bold hover:bg-red-50 rounded-full"
                        onClick={() => navigate('/conversations/create')}
                    />
                </div>
            ) : (
                <div className="flex flex-col gap-2">
                    {conversations.map((conv) => (
                        <div
                            key={conv.id}
                            onClick={() => goToDetail(conv.id)}
                            className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 hover:border-gray-300 hover:shadow-md transition-all cursor-pointer group"
                        >
                            <Avatar
                                label={conv.participant.charAt(0).toUpperCase()}
                                size="large"
                                shape="circle"
                                className="bg-gradient-to-br from-gray-100 to-gray-200 text-gray-600 font-bold border border-white shadow-sm"
                            />
                            <div className="flex-grow min-w-0">
                                <div className="flex justify-between items-baseline mb-1">
                                    <h3 className="font-bold text-gray-900 truncate pr-2">{conv.participant}</h3>
                                    {/* Timestamp could go here if available */}
                                </div>
                                <p className="text-gray-500 truncate text-sm">
                                    {conv.lastMessage || <span className="italic text-gray-300">Aucun message</span>}
                                </p>
                            </div>
                            <i className="pi pi-chevron-right text-gray-300 group-hover:text-gray-600 group-hover:translate-x-1 transition-all"></i>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
