import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { UserInfo, ChangePasswordRequest } from '../../../core/models/auth.model';

/**
 * Profile/Account API Service
 * Service chuyên biệt cho các API quản lý thông tin tài khoản cá nhân
 */
@Injectable({
    providedIn: 'root'
})
export class ProfileApiService {
    private apiService = inject(ApiService);

    // ========== Observable Methods ==========

    /**
     * Lấy thông tin profile của user hiện tại
     */
    getProfile(): Observable<UserInfo> {
        return this.apiService.get<UserInfo>('profile');
    }

    /**
     * Cập nhật thông tin profile
     */
    updateProfile(profile: Partial<UserInfo>): Observable<UserInfo> {
        return this.apiService.put<UserInfo>('profile', profile);
    }

    /**
     * Đổi mật khẩu
     */
    changePassword(request: ChangePasswordRequest): Observable<void> {
        return this.apiService.post<void>('profile/change-password', request);
    }

    /**
     * Upload avatar (gửi base64 string)
     */
    uploadAvatar(base64String: string): Observable<{ avatar: string; avatarBase64?: string | null }> {
        return this.apiService.post<{ avatar: string; avatarBase64?: string | null }>('users/update-avatar', {
            avatarBase64: base64String
        });
    }

    /**
     * Cập nhật thông tin nhân viên của user hiện tại
     */
    updateEmployeeInfo(employeeInfo: any): Observable<any> {
        return this.apiService.put<any>('profile/employee', employeeInfo);
    }

    /**
     * Lấy thông tin nhân viên của user hiện tại
     */
    getEmployeeInfo(): Observable<any> {
        return this.apiService.get<any>('profile/employee');
    }

    // ========== Async/Await Methods ==========

    /**
     * Lấy thông tin profile của user hiện tại (async/await)
     */
    async getProfileAsync(): Promise<UserInfo> {
        return this.apiService.getAsync<UserInfo>('profile');
    }

    /**
     * Cập nhật thông tin profile (async/await)
     */
    async updateProfileAsync(profile: Partial<UserInfo>): Promise<UserInfo> {
        return this.apiService.putAsync<UserInfo>('profile', profile);
    }

    /**
     * Đổi mật khẩu (async/await)
     */
    async changePasswordAsync(request: any): Promise<void> {
        return this.apiService.postAsync<void>('users/change-password', request);
    }

    /**
     * Upload avatar (async/await - gửi base64 string)
     */
    async uploadAvatarAsync(base64String: string): Promise<{ avatar: string; avatarBase64?: string | null }> {
        return this.apiService.postAsync<{ avatar: string; avatarBase64?: string | null }>('users/update-avatar', {
            avatarBase64: base64String
        });
    }

    /**
     * Cập nhật thông tin nhân viên của user hiện tại (async/await)
     */
    async updateEmployeeInfoAsync(employeeInfo: any): Promise<any> {
        return this.apiService.putAsync<any>('profile/employee', employeeInfo);
    }

    /**
     * Lấy thông tin nhân viên của user hiện tại (async/await)
     */
    async getEmployeeInfoAsync(): Promise<any> {
        return this.apiService.getAsync<any>('profile/employee');
    }

    /**
     * Lấy thông tin cá nhân của user hiện tại từ API /users/my-employee
     */
    getMyEmployeeInfo(): Observable<any> {
        return this.apiService.get<any>('users/my-employee');
    }

    /**
     * Lấy thông tin cá nhân của user hiện tại từ API /users/my-employee (async/await)
     */
    async getMyEmployeeInfoAsync(): Promise<any> {
        return this.apiService.getAsync<any>('users/my-employee');
    }

    /**
     * Cập nhật thông tin cá nhân
     */
    updateMyEmployeeInfo(employeeInfo: any): Observable<any> {
        return this.apiService.put<any>('users/my-employee', employeeInfo);
    }

    /**
     * Cập nhật thông tin cá nhân (async/await)
     */
    async updateMyEmployeeInfoAsync(employeeInfo: any): Promise<any> {
        return this.apiService.putAsync<any>('users/my-employee', employeeInfo);
    }
}

