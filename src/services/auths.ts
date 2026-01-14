import type { AuthResponse, LoginData, RegisterData, UserData } from "../types";
import { API_URL } from "../utils/constant";

/**
 * Register a new user
 *
 * @param userData 
 * @returns {Promise<string | undefined>} The token if the user is registered
 * @throws {Error}Error if the user is already registered
 */
export const register = async (userData: RegisterData | null): Promise<string | undefined> => {
    const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData)
    });
    if (!res.ok) {
        let message = `Erreur HTTP : ${res.status}`;
        try {
            const json = await res.json();
            if (json.message) message = json.message;
            else if (json.details) message = Object.values(json.details)[0] as string;
        } catch (e) {
            const error = e as Error;
            message = error.message;
        }

        throw new Error(message);
    }
    const data: AuthResponse = await res.json();
    return data.response;
}

/**
 * Login a user
 *
 * @param credentials 
 * @returns {Promise<string>} The token if the user is logged in
 * @throws {Error} Error if the user is not logged in
 */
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

/**
 * Get the current user
 *
 * @returns {Promise<UserData>} The current user
 * @throws {Error} Error if the user is not logged in
 */
export const getMe = async (): Promise<UserData> => {
    const token = localStorage.getItem('authToken');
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