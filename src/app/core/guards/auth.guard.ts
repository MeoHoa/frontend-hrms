import { inject } from '@angular/core';
import { Router, CanActivateFn, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Auth Guard
 * Bảo vệ các routes yêu cầu đăng nhập
 * Tự động redirect đến trang login nếu chưa đăng nhập hoặc token đã hết hạn
 */
export const authGuard: CanActivateFn = (
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
): boolean => {
    const authService = inject(AuthService);
    const router = inject(Router);

    // Kiểm tra xem user đã đăng nhập chưa
    const hasToken = authService.hasToken();
    
    if (hasToken) {
        // Kiểm tra xem token có hết hạn không
        const isExpired = authService.isTokenExpired();
        
        if (isExpired) {
            // Token đã hết hạn, clear auth (không redirect vì guard sẽ redirect)
            authService.logout(false, false);
            router.navigate(['/auth/login'], {
                queryParams: { returnUrl: state.url }
            });
            return false;
        }
        
        // Token hợp lệ, cho phép truy cập
        return true;
    }

    // Chưa có token, redirect đến trang login với returnUrl
    router.navigate(['/auth/login'], {
        queryParams: { returnUrl: state.url }
    });
    return false;
};

/**
 * Guest Guard
 * Ngược lại với Auth Guard - chỉ cho phép truy cập nếu chưa đăng nhập
 * Thường dùng cho trang login, register
 */
export const guestGuard: CanActivateFn = (): boolean => {
    const authService = inject(AuthService);
    const router = inject(Router);

    // Nếu đã đăng nhập, redirect về dashboard
    if (authService.isAuthenticated()) {
        router.navigate(['/dashboard']);
        return false;
    }

    // Cho phép truy cập nếu chưa đăng nhập
    return true;
};

