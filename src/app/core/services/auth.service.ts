import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthApiService } from '../../pages/auth/services/auth-api.service';

/**
 * Authentication Service
 * Quản lý authentication token và thông tin người dùng
 */
@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly TOKEN_KEY = 'hrms_auth_token';
    private readonly REFRESH_TOKEN_KEY = 'hrms_refresh_token';
    private readonly USER_KEY = 'hrms_user';

    private authApiService = inject(AuthApiService);
    private router = inject(Router);

    // Signal để reactive tracking
    public isAuthenticated = signal<boolean>(this.hasToken());
    public currentUser = signal<any>(this.getUserFromStorage());

    /**
     * Get authentication token
     */
    getToken(): string | null {
        if (typeof window !== 'undefined' && window.localStorage) {
            return localStorage.getItem(this.TOKEN_KEY);
        }
        return null;
    }

    /**
     * Set authentication token
     */
    setToken(token: string): void {
        if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.setItem(this.TOKEN_KEY, token);
            this.isAuthenticated.set(true);
        }
    }

    /**
     * Get refresh token
     */
    getRefreshToken(): string | null {
        if (typeof window !== 'undefined' && window.localStorage) {
            return localStorage.getItem(this.REFRESH_TOKEN_KEY);
        }
        return null;
    }

    /**
     * Set refresh token
     */
    setRefreshToken(token: string): void {
        if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.setItem(this.REFRESH_TOKEN_KEY, token);
        }
    }

    /**
     * Set user information
     */
    setUser(user: any): void {
        if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.setItem(this.USER_KEY, JSON.stringify(user));
            this.currentUser.set(user);
        }
    }

    /**
     * Get user information
     */
    getUser(): any {
        return this.currentUser();
    }

    /**
     * Check if user has valid token
     */
    hasToken(): boolean {
        return !!this.getToken();
    }

    /**
     * Logout user
     * @param callApi - Nếu true, sẽ gọi API logout trước khi clear local storage
     * @param redirect - Nếu true, sẽ redirect đến trang login (mặc định: true)
     */
    async logout(callApi: boolean = false, redirect: boolean = true): Promise<void> {
        if (callApi) {
            try {
                await this.authApiService.logoutAsync();
            } catch (error) {
                // Ignore error khi logout, vẫn clear local storage
                console.error('Logout API error:', error);
            }
        }

        if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.removeItem(this.TOKEN_KEY);
            localStorage.removeItem(this.REFRESH_TOKEN_KEY);
            localStorage.removeItem(this.USER_KEY);
            this.isAuthenticated.set(false);
            this.currentUser.set(null);
        }

        // Redirect to login page nếu được yêu cầu
        if (redirect) {
            this.router.navigate(['/auth/login']);
        }
    }

    /**
     * Clear all auth data
     */
    clearAuth(): void {
        this.logout();
    }

    /**
     * Get user from storage
     */
    private getUserFromStorage(): any {
        if (typeof window !== 'undefined' && window.localStorage) {
            const userStr = localStorage.getItem(this.USER_KEY);
            if (userStr) {
                try {
                    return JSON.parse(userStr);
                } catch (e) {
                    return null;
                }
            }
        }
        return null;
    }

    /**
     * Check if token is expired (basic check, should be validated with backend)
     */
    isTokenExpired(): boolean {
        const token = this.getToken();
        if (!token) return true;

        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const exp = payload.exp * 1000; // Convert to milliseconds
            return Date.now() >= exp;
        } catch (e) {
            return true;
        }
    }
}

