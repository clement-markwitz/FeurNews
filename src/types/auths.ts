/**
 * Represent the response of the auth
 */
export interface AuthResponse {
    banned: boolean;
    response: string;
    expiresIn: string;
    username: string;
}

/**
 * Represent the data of the register
 */
export interface RegisterData {
    name: string;
    password: string;
    mail: string;
    username: string;
    birth_date: string;
}

/**
 * Represent the data of the login
 */
export interface LoginData {
    username: string;
    password: string;
}