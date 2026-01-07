
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { getConversation, createConversation } from '../services/api';
import type { Conversation, Message } from '../types/api';
import { Avatar } from 'primereact/avatar';

export default function ConversationDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [conversation, setConversation] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    // const [sending, setSending] = useState(false); // Can be used for immediate disable

    const fetchDetail = async () => {
        try {
            if (!id) return;
            const data = await getConversation(parseInt(id));
            setConversation(data);
            if (data.messages) {
                setMessages(data.messages);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDetail();
        // Optional: Poll for new messages every few seconds
        const interval = setInterval(fetchDetail, 5000);
        return () => clearInterval(interval);
    }, [id]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !conversation) return;

        // Optimistic UI updates could happen here

        try {
            // Using createConversation for sending a message
            // Ideally backend supports POST /conversations/:id/messages
            // But if we reuse creating conversation, we need recipient username

            await createConversation({
                recipientUsername: conversation.participant,
                message: newMessage.trim()
            });

            setNewMessage('');
            fetchDetail(); // Refresh immediately
        } catch (error) {
            console.error("Failed to send message", error);
        }
    };

    if (loading) return (
        <div className="flex justify-center h-screen items-center">
            <i className="pi pi-spin pi-spinner text-4xl text-gray-300"></i>
        </div>
    );

    if (!conversation) return (
        <div className="flex flex-col items-center justify-center h-[50vh]">
            <p className="text-gray-500 mb-4">Conversation introuvable</p>
            <Button label="Retour" onClick={() => navigate('/conversations')} text />
        </div>
    );

    return (
        <div className="flex flex-col h-[calc(100vh-80px)] max-w-2xl mx-auto bg-white sm:border-x border-gray-100 shadow-sm relative">
            {/* Header */}
            <div className="p-4 border-b border-gray-100 flex items-center gap-4 bg-white/80 backdrop-blur-md sticky top-0 z-10">
                <Button
                    icon="pi pi-arrow-left"
                    text rounded
                    className="w-10 h-10 text-gray-600 hover:bg-gray-100"
                    onClick={() => navigate('/conversations')}
                />
                <Avatar
                    label={conversation.participant.charAt(0).toUpperCase()}
                    shape="circle"
                    className="bg-gray-200 text-gray-700 font-bold"
                />
                <div>
                    <h2 className="font-bold text-gray-900 leading-tight">{conversation.participant}</h2>
                    <p className="text-xs text-green-500 font-medium">En ligne</p>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-gray-50/30 scroll-smooth">
                {messages.length === 0 ? (
                    <div className="text-center text-gray-400 py-10 text-sm">
                        Début de la conversation avec {conversation.participant}
                    </div>
                ) : (
                    messages.map((msg) => {
                        const isMe = msg.senderUsername !== conversation.participant; // Simple check, ideally check vs actual current username
                        return (
                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`
                                    max-w-[75%] p-3 rounded-2xl shadow-sm text-sm leading-relaxed
                                    ${isMe
                                        ? 'bg-blue-600 text-white rounded-br-none'
                                        : 'bg-white border border-gray-100 text-gray-800 rounded-bl-none'
                                    }
                                `}>
                                    {msg.text}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Input Area */}
            <div className="p-3 bg-white border-t border-gray-100">
                <form onSubmit={handleSend} className="flex gap-2 items-end">
                    <InputText
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Votre message..."
                        className="flex-grow rounded-2xl border-gray-200 bg-gray-50 focus:bg-white transition-all py-3 px-4"
                        autoFocus
                    />
                    <Button
                        icon="pi pi-send"
                        type="submit"
                        className="rounded-full w-12 h-12 flex-shrink-0 bg-blue-600 border-none hover:bg-blue-700 shadow-md"
                        disabled={!newMessage.trim()}
                    />
                </form>
            </div>
        </div>
    );
}
