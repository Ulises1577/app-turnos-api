import { useState, createContext, useContext } from 'react';

const ApiContext = createContext();

export function ApiProvider({ children }) {
    const [urlBase, setUrlBase] = useState('http://localhost:3000/api');
    
    // Recuperar token y usuario previo si existe
    const [authorization, setAuthState] = useState(() => {
        return localStorage.getItem('auth_token') || '';
    });
    const [currentUser, setCurrentUser] = useState(() => {
        try {
            const saved = localStorage.getItem('auth_user');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });

    function setAuthorization(token) {
        setAuthState(token);
        if (token) {
            localStorage.setItem('auth_token', token);
        } else {
            localStorage.removeItem('auth_token');
        }
    }

    function saveUserSession(token, user) {
        const fullToken = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
        setAuthState(fullToken);
        setCurrentUser(user);
        localStorage.setItem('auth_token', fullToken);
        localStorage.setItem('auth_user', JSON.stringify(user));
    }

    function logout() {
        setAuthState('');
        setCurrentUser(null);
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
    }

    async function request(url, options = {}) {
        options = { ...options };
        options.headers = { ...options.headers };

        if (options.body) {
            if (typeof options.body !== 'string') {
                options.body = JSON.stringify(options.body);
                options.headers['Content-Type'] = 'application/json'; 
            }
        }

        if (options.json) {
            options.headers['Accept'] = 'application/json';
        }

        if (authorization) {
            options.headers['Authorization'] = authorization;
        } 

        const res = await fetch(urlBase + url, {
            ...options,
        });

        if (!res.ok) {
            let errorMsg = `Error: ${res.status} ${res.statusText}`;
            try {
                const errData = await res.json();
                if (errData?.error) {
                    errorMsg = errData.error;
                } else if (errData?.message) {
                    errorMsg = errData.message;
                }
            } catch {
                // Si la respuesta no es json
            }
            throw new Error(errorMsg);
        }

        if (options.json) {
            return await res.json();
        }

        return await res.text();
    }

    async function get(url) {
        return await request(url, { method: 'GET' });
    }

    async function getJson(url, options = {}) {
        return await request(url, { 
            method: 'GET', 
            json: true, 
            ...options 
        });
    }

    async function post(url, body) {
        return await request(url, {
            method: 'POST',
            body,
        });
    }

    async function postJson(url, body) {
        return await request(url, {
            method: 'POST',
            body,
            json: true,
        });
    }

    async function patchJson(url, body) {
        return await request(url, {
            method: 'PATCH',
            body,
            json: true,
        });
    }

    async function putJson(url, body) {
        return await request(url, {
            method: 'PUT',
            body,
            json: true,
        });
    }

    async function deleteJson(url) {
        return await request(url, {
            method: 'DELETE',
            json: true,
        });
    }

    return (
        <ApiContext.Provider 
            value={{ 
                urlBase, 
                setUrlBase, 
                request,
                get,
                getJson,
                post,
                postJson,
                patchJson,
                putJson,
                deleteJson,
                authorization,
                setAuthorization,
                currentUser,
                setCurrentUser,
                saveUserSession,
                logout
            }}
        >
            {children}
        </ApiContext.Provider>
    );
}

export default function useApi() {
    return useContext(ApiContext);
}