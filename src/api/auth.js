import client from './client';

const AUTH_PATH = '/usuario/auth';
const ANON_CREDENTIALS = {
    email: 'anonimo@anonimo.com',
    password: 'segura123',
};

export async function loginAnonymous() {
    const resp = await client.post(AUTH_PATH, ANON_CREDENTIALS);
    // Expect token in resp.data.token or resp.data.accessToken; fallback to resp.data
    const data = resp?.data;
    const token = data?.token || data?.accessToken || (typeof data === 'string' ? data : null);
    if (!token) {
        throw new Error('Token no encontrado en la respuesta de autenticación');
    }
    localStorage.setItem('auth_token', token);
    return token;
}

export function logout() {
    localStorage.removeItem('auth_token');
}

export function getToken() {
    return localStorage.getItem('auth_token');
}

export function isAuthenticated() {
    return !!getToken();
}
