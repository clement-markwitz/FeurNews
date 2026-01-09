import type {
    AuthResponse,
    CreatePageData,
    LoginData,
    PageData,
    PostData,
    PostsData,
    RegisterData,
    StatsData,
    UserData,
    PostWithNotes,
    NoteDTO,
    ConversationData
} from "../types/api.ts";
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
    const postData: PostData[] = await getPosts();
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

export const searchPosts = async (query: string): Promise<PostData[]> => {
    const token = localStorage.getItem('authToken');
    const encodedQuery = encodeURIComponent(query);
    const res = await fetch(`${API_URL}/posts/search?query=${encodedQuery}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

export const searchPages = async (theme: string): Promise<PageData[]> => {
    const token = localStorage.getItem('authToken');
    const encodedQuery = encodeURIComponent(theme);
    const res = await fetch(`${API_URL}/pages/search?query=${encodedQuery}`, {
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
export const getCountPost = async (postId: string) => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}/likes/count`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
    if (!res.ok) {
        throw new Error(`Erreur`);
    }
    return await res.json();
}


export const checkUserLiked = async (postId: string): Promise<boolean> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}/likes/me`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) return false; // En cas d'erreur, on considère non liké
    return res.json();
}

export const unlikePost = async (postId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}/likes`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) throw new Error("Erreur lors du unlike");
}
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
        console.error(error);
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

export const getPage = async (pageId: string): Promise<PageData> => {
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
    return data;
}

export const isUserMemberOfPage = async (pageId: string, userId: string): Promise<boolean> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages/${pageId}/is-member/${userId}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

export const joinPage = async (pageId: string, userId: string): Promise<PageData> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages/${pageId}/users/${userId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data;
}

export const getPageMembers = async (pageId : string) : Promise<string[]> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages/${pageId}/users`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data;
}

export const getPostWithNotes = async (postId: string): Promise<PostWithNotes> => {
    const token = localStorage.getItem('authToken');

    const res = await fetch(`${API_URL}/posts/${postId}/all-notes`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

export const createNote = async (postId: string, comment: string, score: number = 5): Promise<NoteDTO> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}/notes`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ comment, score })
    });

    if (!res.ok) throw new Error(`Erreur lors de l'envoi du commentaire: ${res.status}`);
    return res.json();
}

export const getAverageRating = async (postId: string): Promise<number> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}/notes/average`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
    if (!res.ok) return 0;
    const data = await res.json();
    return data.averageScore || 0;
}

export const getCommentCount = async (postId: string): Promise<number> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}/notes`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!res.ok) return 0;
    const data = await res.json();
    return Array.isArray(data) ? data.filter((note: NoteDTO) => note.comment && note.comment.trim() !== "").length : 0;
}

export const getUserNote = async (postId: string, userId: string): Promise<NoteDTO | null> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}/notes/user/${userId}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (res.status === 404) {
        return null;
    }

    if (!res.ok) return null;
    return res.json();
}

export const likePost = async (postId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}/likes`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) throw new Error("Erreur lors du like");
}

export const getCurrentUserId = (): string | null => {
    const token = localStorage.getItem('authToken');

    if (!token) return null;
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.userId || payload.id || null;
    } catch (e) {
        return null;
    }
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

export const followUser = async (userId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/users/${userId}/followers`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        throw new Error("Impossible de s'abonner");
    }
};
export const updateUser = async (userId: string, data: Partial<UserData>): Promise<UserData> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/users/${userId}`, {
        method: 'PUT',
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });

    if (!res.ok) {
        throw new Error(`Erreur lors de la mise à jour (${res.status})`);
    }

    return res.json();
};



export const unbanUser = async (userId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non authentifié");

    const res = await fetch(`${API_URL}/users/${userId}/unban`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    });

    if (!res.ok) {
        throw new Error(`Erreur lors du débannissement (${res.status})`);
    }
};

export const blockUser = async (userId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/users/${userId}/block`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        throw new Error("Impossible de bloquer l'utilisateur");
    }
}

export const unfollowUser = async (userId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté")
    const res = await fetch(`${API_URL}/users/${userId}/unfollowers`, {
        method: 'POST',
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    })
    if (!res.ok) {
        throw new Error("Impossible de se désabonner");
    }
}

export const getUserRecommendations = async (userId: string): Promise<UserData[]> => {
    const token = localStorage.getItem('authToken');

    const res = await fetch(`${API_URL}/users/recommendations/users/${userId}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
    });

    if (res.status === 404) {
        return [];
    }

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    return res.json();
}


export const getBlockedUsers = async (): Promise<UserData[]> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/users/me/blocked`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        throw new Error("Impossible de récupérer les utilisateurs bloqués");
    }
    return res.json();
}

export const unblockUser = async (userId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/users/${userId}/unblock`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        throw new Error("Impossible de débloquer l'utilisateur");
    }
}

// Conversations / Messages
export const getConversations = async (userId: string): Promise<ConversationData[]> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/messages/conversations/user/${userId}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        throw new Error("Impossible de récupérer les conversations");
    }
    return res.json();
}

export const deleteUser = async (userId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/users/${userId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        throw new Error("Impossible de supprimer l'utilisateur");
    }
}


export const deleteConversation = async (conversationId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/messages/conversations/${conversationId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        throw new Error("Impossible de supprimer la conversation");
    }
}