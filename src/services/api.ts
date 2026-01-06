import type {AuthResponse, PostsData, RegisterData, UserData} from "../types/api.ts";
import type {LoginData} from "../types/api.ts";
import { API_URL } from "../utils/constant.ts";

export const getPosts = async (): Promise<PostsData> => {
    const token = localStorage.getItem('authToken');

    if(!token) throw new Error('No auth token found');

    const res = await fetch(`${API_URL}/posts`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

export const register = async (userData: RegisterData | null) : Promise<string | undefined> => {
    const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(userData)
    });
    if(!res.ok){
        let message = `Erreur HTTP : ${res.status}`;
        try {
            const json = await res.json();
            if (json.message) message = json.message;
            else if (json.details) message = Object.values(json.details)[0] as string;
        } catch {
            // Nothing here
        }

        throw new Error(message);
    }
    const data : AuthResponse = await res.json();
    return data.response;
}

//user
export const getUser = async (id: string | undefined) : Promise<UserData> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/users/${id}`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
},
});
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
};

export const login = async (credentials: LoginData): Promise<string> => {
    const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials)
    });

    const data = await res.json();

    if (!res.ok) {
        if (res.status === 403 && data.banned) {
            throw new Error(`Compte banni : ${data.response}`);
        }
        throw new Error(data.message || "Nom d'utilisateur ou mot de passe incorrect");
    }

    return data.response;
};
export const getAbonnement = async (id: string): Promise<UserData[] | null> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/users/${id}/followers`,  {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

export const getMe = async (): Promise<UserData> => {
    const token = localStorage.getItem('authToken'); // On récupère le vrai token stocké
    if (!token) throw new Error("Utilisateur non connecté");

    const res = await fetch(`${API_URL}/users/me`, {
        method: 'GET',
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
        },
    });

    if (!res.ok) throw new Error(`Erreur HTTP ${res.status}`);
    return res.json();
};