import { useNavigate, useParams, useLocation } from "react-router";
import type { MessageData, UserData } from "../../types";
import { useEffect, useRef, useState } from "react";
import { getConversation, getMe, getUser, sendMessage, createOrGetConversation } from "../../services";
import SockJSClient from 'sockjs-client';
import { Client } from "@stomp/stompjs";
import { ProgressSpinner } from "primereact/progressspinner";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Avatar } from "primereact/avatar";
import { Toast } from "primereact/toast";

const ConversationPage = () => {
    const { id, userId: newUserId } = useParams(); // id = existing conv, newUserId = new conv with user
    const location = useLocation();
    const navigate = useNavigate();
    const toast = useRef<Toast>(null);

    const isNewConversation = location.pathname.includes('/conv/new/'); // check if the conversation is new or existing

    const [messages, setMessages] = useState<MessageData[]>([]);
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [messageText, setMessageText] = useState("");
    const [currentUser, setCurrentUser] = useState<UserData | null>(null);
    const [otherUser, setOtherUser] = useState<UserData | null>(null);
    const [conversationId, setConversationId] = useState<string | null>(id || null);
    const [sending, setSending] = useState(false);
    const clientRef = useRef<Client | null>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Load data
    useEffect(() => {
        const init = async () => {
            setLoading(true);
            try {
                const me = await getMe();
                setCurrentUser(me);
                setCurrentUserId(me.userId);

                if (isNewConversation && newUserId) {
                    // New conversation - just load the other user
                    const other = await getUser(newUserId);
                    setOtherUser(other);
                    setMessages([]);
                    setConversationId(null);
                } else if (id) {
                    // Existing conversation
                    const conversationData = await getConversation(id);
                    const otherId = conversationData.user_id_1 === me.userId
                        ? conversationData.user_id_2
                        : conversationData.user_id_1;
                    const other = await getUser(otherId);
                    setOtherUser(other);
                    setMessages(conversationData.messages || []);
                    setConversationId(id);
                }
            } catch (e) {
                console.error("Erreur chargement:", e);
                toast.current?.show({ severity: "error", summary: "Erreur", detail: "Impossible de charger la conversation" });
            } finally {
                setLoading(false);
            }
        };
        init();
    }, [id, newUserId, isNewConversation]);

    // WebSocket connection
    useEffect(() => {
        if (!conversationId) return;

        const token = localStorage.getItem('authToken');
        if (!token) return;

        const socket = new SockJSClient('http://localhost:8080/ws');
        const client = new Client({
            webSocketFactory: () => socket,
            connectHeaders: {
                Authorization: `Bearer ${token}`
            },
            onConnect: () => {
                client.subscribe('/user/queue/messages', (message) => {
                    const receivedMsg: MessageData = JSON.parse(message.body);
                    setMessages((prev) => [...prev, receivedMsg]);
                });
            },
            onStompError: (frame) => {
                console.error('Erreur STOMP: ' + frame.headers['message']);
            }
        });

        client.activate();
        clientRef.current = client;

        return () => {
            client.deactivate();
        };
    }, [conversationId]);

    /**
     * Handle sending a message
     */
    const handleSendMessage = async () => {
        if (!messageText.trim() || !currentUserId) return;
        const text = messageText.trim();
        setMessageText("");
        setSending(true);

        try {
            if (isNewConversation && !conversationId && newUserId) {
                // Create new conversation and send first message
                const conv = await createOrGetConversation(currentUserId, newUserId);
                await sendMessage(conv.dmId!, text, currentUserId);

                // Navigate to the real conversation URL
                navigate(`/conv/${conv.dmId}`, { replace: true });
                toast.current?.show({ severity: "success", summary: "Envoyé", detail: "Conversation créée !" });
            } else if (conversationId) {
                // Send to existing conversation
                await sendMessage(conversationId, text, currentUserId);
            }
        } catch (e) {
            console.error(e);
            toast.current?.show({ severity: "error", summary: "Erreur", detail: "Impossible d'envoyer le message" });
        }
        setSending(false);
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-white dark:bg-gray-900">
                <ProgressSpinner />
            </div>
        );
    }

    return (
        <div className="max-w-[600px] w-full mx-auto border-x border-gray-200 dark:border-gray-800 h-screen bg-white dark:bg-gray-900 text-black dark:text-white font-sans flex flex-col transition-colors duration-300">
            <Toast ref={toast} />

            {/* Header Sticky */}
            <div className="sticky top-14 sm:top-0 z-50 bg-white/85 dark:bg-gray-900/85 backdrop-blur-md px-4 py-3 flex items-center gap-3 border-b border-gray-100 dark:border-gray-800 transition-colors">
                <Button
                    icon="pi pi-arrow-left"
                    text
                    rounded
                    aria-label="Retour"
                    className="!text-black dark:!text-white hover:!bg-gray-100 dark:hover:!bg-gray-800 !w-9 !h-9"
                    onClick={() => navigate(-1)}
                />
                <div className="flex items-center gap-3 flex-1">
                    <Avatar
                        image={otherUser?.avatarUrl || undefined}
                        size="normal"
                        shape="circle"
                        className="flex-shrink-0"
                        style={{ backgroundColor: !otherUser?.avatarUrl ? '#fc5522' : undefined, color: '#ffffff' }}
                        label={!otherUser?.avatarUrl ? otherUser?.username?.charAt(0).toUpperCase() : undefined}
                    />
                    <div className="flex flex-col">
                        {/* Le texte hérite de dark:text-white du parent */}
                        <h2 className="text-base font-bold leading-tight m-0">{otherUser?.name || "Conversation"}</h2>
                        <span className="text-xs text-gray-500 dark:text-gray-400">@{otherUser?.username || "user"}</span>
                    </div>
                </div>
                {isNewConversation && (
                    <span className="text-xs bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 px-2 py-1 rounded-full">Nouveau</span>
                )}
            </div>

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2 bg-gray-50/30 dark:bg-gray-900">
                {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center px-8">
                        <i className="pi pi-comments text-6xl text-gray-300 dark:text-gray-700 mb-4"></i>
                        <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">
                            {isNewConversation ? "Nouvelle conversation" : "Aucun message"}
                        </h3>
                        <p className="text-gray-500 dark:text-gray-500 text-sm">
                            {isNewConversation
                                ? `Envoyez votre premier message à ${otherUser?.name || otherUser?.username} !`
                                : "Commencez la conversation en envoyant un message !"
                            }
                        </p>
                    </div>
                ) : (
                    messages.map((msg, idx) => {
                        const isMe = msg.from === currentUserId;
                        return (
                            <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'} items-end gap-2`}>
                                {!isMe && (
                                    <Avatar
                                        image={otherUser?.avatarUrl || undefined}
                                        shape="circle"
                                        className="flex-shrink-0 mb-1"
                                        style={{ backgroundColor: !otherUser?.avatarUrl ? '#fc5522' : undefined, color: '#ffffff', width: '28px', height: '28px' }}
                                        label={!otherUser?.avatarUrl ? otherUser?.username?.charAt(0).toUpperCase() : undefined}
                                    />
                                )}
                                <div
                                    className={`max-w-[70%] px-4 py-2 rounded-3xl text-[15px] shadow-sm break-words ${isMe
                                        ? 'bg-[#1d3557] text-white rounded-br-md' // Message envoyé (reste bleu/foncé)
                                        : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-gray-700 rounded-bl-md' // Message reçu (devient gris foncé)
                                    }`}
                                >
                                    <p className="m-0 leading-relaxed">{msg.text}</p>
                                    {msg.sentAt && (
                                        <span className={`text-[10px] block mt-1 ${isMe ? 'text-gray-300' : 'text-gray-400 dark:text-gray-500'}`}>
                                            {new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    )}
                                </div>
                                {isMe && (
                                    <Avatar
                                        image={currentUser?.avatarUrl || undefined}
                                        shape="circle"
                                        className="flex-shrink-0 mb-1"
                                        style={{ backgroundColor: !currentUser?.avatarUrl ? '#fc5522' : undefined, color: '#ffffff', width: '28px', height: '28px' }}
                                        label={!currentUser?.avatarUrl ? currentUser?.username?.charAt(0).toUpperCase() : undefined}
                                    />
                                )}
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Message input */}
            <div className="sticky bottom-0 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 p-4 transition-colors">
                <div className="flex items-center gap-2">
                    <div className="flex-1 relative">
                        <InputText
                            value={messageText}
                            onChange={(e) => setMessageText(e.target.value)}
                            onKeyUp={handleKeyPress}
                            placeholder={isNewConversation ? "Écrivez votre premier message..." : "Envoyer un message..."}
                            className="w-full !rounded-full !bg-gray-100 dark:!bg-gray-800 !border-0 !pl-4 !pr-12 !py-3 focus:!ring-2 focus:!ring-[#1d3557]/20 dark:!text-white dark:placeholder-gray-400"
                        />
                    </div>
                    <Button
                        icon="pi pi-send"
                        rounded
                        loading={sending}
                        className={`!w-10 !h-10 ${messageText.trim()
                            ? '!bg-[#1d3557] !border-[#1d3557] hover:!bg-[#14283f]'
                            : '!bg-gray-300 dark:!bg-gray-700 !border-gray-300 dark:!border-gray-700 cursor-not-allowed'
                        }`}
                        onClick={handleSendMessage}
                        disabled={!messageText.trim() || sending}
                        aria-label="Envoyer"
                    />
                </div>
            </div>
        </div>
    );
}

export default ConversationPage;