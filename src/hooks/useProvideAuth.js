import { useEffect, useState } from 'react'
import {
    loginAnonymous as loginAnonymousService,
    logout as logoutService,
    getToken as getTokenService,
} from '../api/auth'

export default function useProvideAuth() {
    const [token, setToken] = useState(() => getTokenService())
    const [loading, setLoading] = useState(!token)
    const [error, setError] = useState(null)

    useEffect(() => {
        let mounted = true

        async function init() {
            if (!token) {
                try {
                    setLoading(true)
                    const t = await loginAnonymousService()
                    if (mounted) {
                        setToken(t)
                        setError(null)
                    }
                } catch (err) {
                    if (mounted) setError(err?.message || 'Error al autenticar')
                } finally {
                    if (mounted) setLoading(false)
                }
            } else {
                setLoading(false)
            }
        }

        init()

        return () => {
            mounted = false
        }
        // Intentionally empty dependency array: run once on mount to start anonymous login if needed
    }, [])

    async function loginAnonymous() {
        setLoading(true)
        setError(null)
        try {
            const t = await loginAnonymousService()
            setToken(t)
            return t
        } catch (err) {
            setError(err?.message || 'Error al autenticar')
            throw err
        } finally {
            setLoading(false)
        }
    }

    function logout() {
        logoutService()
        setToken(null)
    }

    function isAuthenticated() {
        return !!token
    }

    return { token, loading, error, loginAnonymous, logout, isAuthenticated }
}
