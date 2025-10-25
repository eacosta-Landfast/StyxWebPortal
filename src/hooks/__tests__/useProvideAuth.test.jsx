import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import useProvideAuth from '../useProvideAuth'
import * as authApi from '../../api/auth'

// A small test component that uses the hook and renders token/loading/error
function TestComponent() {
    const { token, loading, error } = useProvideAuth()
    return (
        <div>
            <div data-testid="loading">{String(loading)}</div>
            <div data-testid="token">{token ?? 'no-token'}</div>
            <div data-testid="error">{error ?? 'no-error'}</div>
        </div>
    )
}

describe('useProvideAuth', () => {
    beforeEach(() => {
        // clear localStorage between tests
        localStorage.clear()
    })

    it('performs anonymous login when no token exists', async () => {
        // Mock api/auth
        authApi.getToken = vi.fn(() => null)
        authApi.loginAnonymous = vi.fn(async () => 'token-123')
        authApi.logout = vi.fn()

        render(<TestComponent />)

        // Initially loading should be true
        expect(screen.getByTestId('loading').textContent).toBe('true')

        // Wait for hook to finish the async login
        await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'))

        expect(screen.getByTestId('token').textContent).toBe('token-123')
        expect(localStorage.getItem('auth_token')).toBe('token-123')
    })

    it('uses existing token if present', async () => {
        localStorage.setItem('auth_token', 'stored-token')
        authApi.getToken = vi.fn(() => 'stored-token')
        authApi.loginAnonymous = vi.fn()

        render(<TestComponent />)

        // Wait for effect to set loading false
        await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'))

        expect(screen.getByTestId('token').textContent).toBe('stored-token')
        expect(authApi.loginAnonymous).not.toHaveBeenCalled()
    })
})
