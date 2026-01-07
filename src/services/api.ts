import type {
    AuthResponse,
    CreatePageData,
    CreateConversationData,
    Conversation,
    PageData,
    PostData,
    PostsData,
    RegisterData, StatsData,
    UserData
} from "../types/api.ts";
import type { LoginData } from "../types/api.ts";
import { API_URL } from "../utils/constant.ts";

export const getPosts = async (): Promise<PostsData> => {
    const token = localStorage.getItem('authToken');

    if (!token) throw new Error('No auth token found');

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

export const getPostByUser = async (id: string): Promise<PostData[]> => {
    let postData: PostData[];
    postData = await getPosts();
    return postData.filter(post => post.userId === id);
}

export const createPost = async (postData: PostData, token: string | null) => {
    if (!token) throw new Error("Non authentifié");

    const res = await fetch(`${API_URL}/posts`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(postData)
    });

    if (!res.ok) {
        throw new Error(`Erreur lors de la création du post (${res.status})`);
    }

    return res.json();
};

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
        } catch {
            // Nothing here
        }

        throw new Error(message);
    }
    const data: AuthResponse = await res.json();
    return data.response;
}

//user
export const getUser = async (id: string | undefined): Promise<UserData> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/users/${id}`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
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
export const searchUsers = async (query: string): Promise<UserData[]> => {
    const token = localStorage.getItem('authToken');
    const encodedQuery = encodeURIComponent(query);
    const res = await fetch(`${API_URL}/users/search/by-name?name=${encodedQuery}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

export const getAbonnement = async (id: string): Promise<UserData[] | null> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/users/${id}/followers`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

export const followUser = async (id: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/users/${id}/follow`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

export const unfollowUser = async (id: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/users/${id}/unfollow`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
}


const fetchStat = async (endpoint: string, token: string): Promise<number> => {
    const res = await fetch(`${API_URL}/stats/users/${endpoint}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    });

    if (!res.ok) {
        throw new Error(`Erreur lors de la récupération de ${endpoint}`);
    }

    const text = await res.text();
    return parseInt(text, 10);
};

export const getUserAgeStats = async (token: string) => {
    const [plus18, plus25, plus40] = await Promise.all([
        fetchStat("18_plus", token),
        fetchStat("25_plus", token),
        fetchStat("40_plus", token)
    ]);

    return { plus18, plus25, plus40 };
};

export const getTotalUsers = async (token: string | null): Promise<number> => {
    if (!token) return 0;

    try {
        const response = await fetch(`${API_URL}/stats/total/users`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (response.ok) {
            const count = await response.json();
            return Number(count);
        } else {
            console.error("Erreur API stats user");
            return 0;
        }
    } catch (error) {
        console.error("Erreur réseau stats user", error);
        return 0;
    }
};

export const getTotalPosts = async (token: string | null): Promise<number> => {
    if (!token) return 0;

    try {
        const response = await fetch(`${API_URL}/stats/total/posts`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            }
        })
        if (response.ok) {
            const count = await response.json();
            return Number(count);
        } else {
            console.error("Erreur API stats user");
            return 0;
        }
    } catch (error) {
        console.error("Erreur API stats user");
        return 0;
    }
}

export const getAllStats = async (token: string | null): Promise<StatsData | null> => {
    if (!token) return null;

    try {
        const response = await fetch(`${API_URL}/stats/total/`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (response.ok) {
            return await response.json();
        } else {
            console.error("Erreur API stats global");
            return null;
        }
    } catch (error) {
        console.error("Erreur réseau stats", error);
        return null;
    }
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

export const createPage = async (pageData: CreatePageData): Promise<PageData> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(pageData)
    });

    if (!res.ok) {
        let message = `Erreur HTTP : ${res.status}`;
        try {
            const json = await res.json();
            if (json.message) message = json.message;
            else if (json.details) {
                message = Object.entries(json.details)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(', ');
            }
        } catch {
            // Nothing here
        }

        throw new Error(message);
    }

    return res.json();
}

export const joinPage = async (pageId: number): Promise<void> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages/${pageId}/join`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

export const leavePage = async (pageId: number): Promise<void> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages/${pageId}/leave`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
}


export const getPage = async (pageId: number): Promise<PageData> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages/${pageId}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

export const getPages = async (): Promise<PageData[]> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    console.log('[DEBUG] getPages API response:', data);
    return data;
}

export const banUser = async (userId: string, reason: string, durationHours: number): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non authentifié");

    const res = await fetch(`${API_URL}/users/${userId}/ban`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ reason, durationHours })
    });

    if (!res.ok) {
        let message = `Erreur lors du bannissement (${res.status})`;
        try {
            const json = await res.json();
            if (json.message) message = json.message;
        } catch (e) { }
        throw new Error(message);
    }
};


export const createConversation = async (data: CreateConversationData): Promise<void> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/conversations`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });

    if (!res.ok) {
        let message = `Erreur HTTP : ${res.status}`;
        try {
            const text = await res.text();
            try {
                const json = JSON.parse(text);
                if (json.message) message = json.message;
                else if (json.error) message = json.error;
            } catch {
                if (text && text.length < 200) message = `Erreur: ${text}`;
            }
        } catch {
            // Nothing here
        }
        throw new Error(message);
    }
}

export const getConversations = async (): Promise<Conversation[]> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/conversations`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

export const getConversation = async (id: number): Promise<Conversation> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/conversations/${id}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}
