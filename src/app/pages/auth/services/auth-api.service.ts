import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import {
    LoginRequest,
    LoginResponse,
    RefreshTokenRequest,
    RefreshTokenResponse,
    UserInfo,
    ChangePasswordRequest
} from '../../../core/models/auth.model';

/**
 * Auth API Service
 * Service chuyên biệt cho các API authentication
 */
@Injectable({
    providedIn: 'root'
})
export class AuthApiService {
    private apiService = inject(ApiService);

    // ========== Observable Methods ==========

    /**
     * Đăng nhập
     */
    login(request: LoginRequest): Observable<LoginResponse> {
        return this.apiService.post<LoginResponse>('auth/login', request);
    }

    /**
     * Đăng xuất
     */
    logout(): Observable<void> {
        return this.apiService.post<void>('auth/logout', {});
    }

    /**
     * Refresh token
     */
    refreshToken(request: RefreshTokenRequest): Observable<RefreshTokenResponse> {
        return this.apiService.post<RefreshTokenResponse>('auth/refresh', request);
    }

    /**
     * Lấy thông tin user hiện tại
     */
    getCurrentUser(): Observable<UserInfo> {
        return this.apiService.get<UserInfo>('auth/me');
    }

    /**
     * Đổi mật khẩu
     */
    changePassword(request: ChangePasswordRequest): Observable<void> {
        return this.apiService.post<void>('auth/change-password', request);
    }

    /**
     * Quên mật khẩu - Gửi email reset
     */
    forgotPassword(email: string): Observable<{ message: string }> {
        return this.apiService.post<{ message: string }>('auth/forgot-password', { email });
    }

    /**
     * Reset mật khẩu
     */
    resetPassword(token: string, newPassword: string): Observable<{ message: string }> {
        return this.apiService.post<{ message: string }>('auth/reset-password', {
            token,
            newPassword
        });
    }

    /**
     * Xác thực token (kiểm tra token còn hợp lệ không)
     */
    validateToken(): Observable<{ valid: boolean }> {
        return this.apiService.get<{ valid: boolean }>('auth/validate');
    }

    // ========== Async/Await Methods ==========

    /**
     * Đăng nhập với async/await
     */
    async loginAsync(request: LoginRequest): Promise<LoginResponse> {
        return this.apiService.postAsync<LoginResponse>('auth/login', request);
    }

    /**
     * Đăng xuất với async/await
     */
    async logoutAsync(): Promise<void> {
        return this.apiService.postAsync<void>('auth/logout', {});
    }

    /**
     * Refresh token với async/await
     */
    async refreshTokenAsync(request: RefreshTokenRequest): Promise<RefreshTokenResponse> {
        return this.apiService.postAsync<RefreshTokenResponse>('auth/refresh', request);
    }

    /**
     * Lấy thông tin user hiện tại với async/await
     */
    async getCurrentUserAsync(): Promise<UserInfo> {
        return this.apiService.getAsync<UserInfo>('auth/me');
    }

    /**
     * Đổi mật khẩu với async/await
     */
    async changePasswordAsync(request: ChangePasswordRequest): Promise<void> {
        return this.apiService.postAsync<void>('auth/change-password', request);
    }

    /**
     * Quên mật khẩu với async/await
     */
    async forgotPasswordAsync(email: string): Promise<{ message: string }> {
        return this.apiService.postAsync<{ message: string }>('auth/forgot-password', { email });
    }

    /**
     * Reset mật khẩu với async/await
     */
    async resetPasswordAsync(token: string, newPassword: string): Promise<{ message: string }> {
        return this.apiService.postAsync<{ message: string }>('auth/reset-password', {
            token,
            newPassword
        });
    }

    /**
     * Xác thực token với async/await
     */
    async validateTokenAsync(): Promise<{ valid: boolean }> {
        return this.apiService.getAsync<{ valid: boolean }>('auth/validate');
    }
}

