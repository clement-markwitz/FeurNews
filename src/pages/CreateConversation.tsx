import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { createConversation, searchUsers } from '../services/api'; // Added searchUsers
import type { CreateConversationData } from '../types/api';

export default function CreateConversation() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        recipientUsername: '',
        message: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const username = formData.recipientUsername.trim();
            if (!username) {
                setError("Veuillez saisir un nom d'utilisateur");
                setLoading(false);
                return;
            }

            // Step 1: Resolve User ID
            let recipientId: string | undefined;
            try {
                const users = await searchUsers(username);
                const exactMatch = users.find(u => u.username.toLowerCase() === username.toLowerCase());

                if (exactMatch) {
                    recipientId = exactMatch.userId;
                    // console.log(`User found: ${username} -> ${recipientId}`);
                } else {
                    setError("Utilisateur introuvable. Veuillez vérifier le nom d'utilisateur.");
                    setLoading(false);
                    return;
                }
            } catch (err) {
                console.warn("Search error", err);
                setError("Impossible de vérifier l'utilisateur. Réessayez.");
                setLoading(false);
                return;
            }

            // Try matching the GET structures: 'participant' and 'text'
            const payload: any = {
                participant: username,
                text: formData.message.trim()
            };

            console.log("Sending payload:", payload);

            await createConversation(payload);
            navigate('/conversations');
        } catch (err: any) {
            // Show the raw error from API to help debugging
            console.error("Creation error:", err);
            setError(err.message || 'Une erreur est survenue');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto p-4">
            <div className="mb-6">
                <Button
                    icon="pi pi-arrow-left"
                    text
                    className="mb-4 pl-0 text-gray-600 hover:bg-transparent hover:text-black"
                    onClick={() => navigate('/conversations')}
                    label="Retour"
                />
                <h1 className="text-3xl font-bold text-black mb-2">Nouvelle Conversation</h1>
                <p className="text-gray-500">Engagez une discussion privée.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                {error && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-lg flex items-center gap-2">
                        <i className="pi pi-exclamation-circle"></i>
                        {error}
                    </div>
                )}

                <div className="flex flex-col gap-2">
                    <label htmlFor="recipientUsername" className="font-semibold text-gray-700">Destinataire (Nom d'utilisateur)</label>
                    <InputText
                        id="recipientUsername"
                        value={formData.recipientUsername}
                        onChange={(e) => setFormData({ ...formData, recipientUsername: e.target.value })}
                        placeholder="Ex: john_doe"
                        className="w-full p-3 border-gray-200 rounded-xl focus:ring-primary"
                        required
                        autoFocus
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <label htmlFor="message" className="font-semibold text-gray-700">Message</label>
                    <InputTextarea
                        id="message"
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Écrivez votre message..."
                        className="w-full p-3 border-gray-200 rounded-xl focus:ring-primary"
                        rows={5}
                        required
                    />
                </div>

                <div className="pt-4">
                    <Button
                        label={loading ? "Envoi en cours..." : "Démarrer la conversation"}
                        icon={loading ? "pi pi-spin pi-spinner" : "pi pi-send"}
                        className="w-full py-3 font-bold text-white border-none rounded-full bg-gradient-to-r from-[#e63946] to-[#fca311] hover:opacity-90 transition-all shadow-md"
                        type="submit"
                        disabled={loading}
                    />
                </div>
            </form>
        </div>
    );
}
