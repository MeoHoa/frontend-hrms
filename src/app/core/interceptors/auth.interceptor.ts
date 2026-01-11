import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

/**
 * Authentication Interceptor
 * Tự động thêm Authorization header vào mọi HTTP request
 */
export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
    const authService = inject(AuthService);
    const token = authService.getToken();

    // Nếu có token, thêm vào header
    if (token && !req.headers.has('Authorization')) {
        // Clone request và thêm Authorization header
        const authReq = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });
        return next(authReq);
    }

    // Nếu không có token, forward request như bình thường
    return next(req);
};

