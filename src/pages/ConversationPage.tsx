import {useParams} from "react-router";
import type {MessageData, UserData} from "../types/api.ts";
import {useEffect, useRef, useState} from "react";
import { getMe, getMessages} from "../services/api.ts";
import SockJSClient from 'sockjs-client';
import {Client} from "@stomp/stompjs";
import {ProgressSpinner} from "primereact/progressspinner";
import {Button} from "primereact/button";
import {InputText} from "primereact/inputtext";
import {Avatar} from "primereact/avatar";

const ConversationPage = () => {
    const { id} = useParams();
    const [messages, setMessages] = useState<MessageData[]>([]);
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [userId, setUserId] = useState<string | null>(null);
    const [messageText, setMessageText] = useState("");
    const [currentUser, setCurrentUser] = useState<UserData | null>(null);
    const [otherUser, ] = useState<UserData | null>(null);
    const clientRef = useRef<Client | null>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (!id) return;
        const token = localStorage.getItem('authToken');
        const socket = new SockJSClient('http://localhost:8080/ws');
        if (!token) {
            console.error("Aucun token trouvé, impossible de se connecter au WebSocket");
            setLoading(false);
            return;
        }

        const loadHistory = async () => {
            try {
                const history = await getMessages(id);
                const user: UserData = await getMe();
                setUserId(user.userId);
                setCurrentUser(user);
                setMessages(history);

                // Déterminer l'autre utilisateur
                if (history.length > 0) {
                    // Simuler les données de l'autre utilisateur (à adapter selon votre API)

                }
            } catch (e) {
                console.error("Erreur chargement historique:", e);
            } finally {
                setLoading(false);
            }
        };
        loadHistory();

        const client = new Client({
            webSocketFactory: () => socket,
            connectHeaders: {
                Authorization: `Bearer ${token}`
            },
            onConnect: () => {
                console.log("Connecté au Chat WebSocket");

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
    }, [id]);

    const handleSendMessage = () => {
        if (!messageText.trim() || !clientRef.current || !id) return;

        const message = {
            to: id,
            text: messageText,
            sentAt: new Date().toISOString()
        };

        clientRef.current.publish({
            destination: '/app/chat',
            body: JSON.stringify(message)
        });

        setMessageText("");
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <ProgressSpinner />
            </div>
        );
    }

    return (
        <div className="max-w-[600px] w-full mx-auto border-x border-gray-200 h-screen bg-white text-black font-sans flex flex-col">

            {/* Header */}
            <div className="sticky top-0 z-50 bg-white/85 backdrop-blur-md px-4 py-3 flex items-center gap-3 border-b border-gray-100">
                <Button
                    icon="pi pi-arrow-left"
                    text
                    rounded
                    aria-label="Retour"
                    className="!text-black hover:!bg-gray-100 !w-9 !h-9"
                    onClick={() => window.history.back()}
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
                        <h2 className="text-base font-bold leading-tight m-0">{otherUser?.name || "Conversation"}</h2>
                        <span className="text-xs text-gray-500">@{otherUser?.username || "user"}</span>
                    </div>
                </div>
                <Button
                    icon="pi pi-ellipsis-v"
                    rounded
                    text
                    className="!text-black hover:!bg-gray-100"
                    aria-label="Options"
                />
            </div>

            {/* Liste des messages */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2 bg-gray-50/30">
                {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center px-8">
                        <i className="pi pi-comments text-6xl text-gray-300 mb-4"></i>
                        <h3 className="text-xl font-bold text-gray-700 mb-2">Aucun message</h3>
                        <p className="text-gray-500 text-sm">Commencez la conversation en envoyant un message !</p>
                    </div>
                ) : (
                    messages.map((msg, idx) => {
                        const isMe = msg.from === userId;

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
                                    className={`max-w-[70%] px-4 py-2 rounded-3xl text-[15px] shadow-sm break-words ${
                                        isMe
                                            ? 'bg-[#1d3557] text-white rounded-br-md'
                                            : 'bg-white text-gray-800 border border-gray-100 rounded-bl-md'
                                    }`}
                                >
                                    <p className="m-0 leading-relaxed">{msg.text}</p>
                                    {msg.sentAt && (
                                        <span className={`text-[10px] block mt-1 ${isMe ? 'text-gray-300' : 'text-gray-400'}`}>
                                            {new Date(msg.sentAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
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

            {/* Input message */}
            <div className="sticky bottom-0 bg-white border-t border-gray-100 p-4">
                <div className="flex items-center gap-2">
                    <Button
                        icon="pi pi-image"
                        rounded
                        text
                        className="!text-[#1d3557] hover:!bg-gray-100"
                        aria-label="Ajouter une image"
                    />
                    <div className="flex-1 relative">
                        <InputText
                            value={messageText}
                            onChange={(e) => setMessageText(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Envoyer un message..."
                            className="w-full !rounded-full !bg-gray-100 !border-0 !pl-4 !pr-12 !py-3 focus:!ring-2 focus:!ring-[#1d3557]/20"
                        />
                    </div>
                    <Button
                        icon="pi pi-send"
                        rounded
                        className={`!w-10 !h-10 ${
                            messageText.trim()
                                ? '!bg-[#1d3557] !border-[#1d3557] hover:!bg-[#14283f]'
                                : '!bg-gray-300 !border-gray-300 cursor-not-allowed'
                        }`}
                        onClick={handleSendMessage}
                        disabled={!messageText.trim()}
                        aria-label="Envoyer"
                    />
                </div>
            </div>
        </div>
    );
}

export default ConversationPage;