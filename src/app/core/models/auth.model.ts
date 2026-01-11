/**
 * Login Request Model
 */
export interface LoginRequest {
    username: string;
    password: string;
    rememberMe?: boolean;
}

/**
 * Login Response Model
 */
export interface LoginResponse {
    token: string;
    refreshToken?: string;
    tokenType?: string;
    expiresIn?: number;
    user: UserInfo;
}

/**
 * User Information Model
 */
export interface UserInfo {
    id: string | number;
    username: string;
    email?: string;
    phone?: string;
    phoneNumber?: string; // Alternative field name from API
    fullName?: string;
    firstName?: string;
    lastName?: string;
    role?: string; // Role của user (mỗi user chỉ có 1 role)
    roles?: string[]; // Deprecated: giữ lại để tương thích ngược
    permissions?: string[];
    avatar?: string; // URL to avatar image
    avatarBase64?: string | null; // Base64 encoded avatar image
    department?: string;
    position?: string;
    status?: number; // User status from API
    [key: string]: any; // Allow additional properties
}

/**
 * Refresh Token Request
 */
export interface RefreshTokenRequest {
    refreshToken: string;
}

/**
 * Refresh Token Response
 */
export interface RefreshTokenResponse {
    token: string;
    refreshToken?: string;
    expiresIn?: number;
}

/**
 * Change Password Request
 */
export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
    confirmPassword?: string;
}

