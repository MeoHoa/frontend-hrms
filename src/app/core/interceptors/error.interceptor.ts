import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { MessageService } from 'primeng/api';

/**
 * Extract error message from API response
 */
function extractErrorMessage(error: HttpErrorResponse): string | null {
    const errorBody = error.error;

    // Format 1: { message: "error message" }
    if (errorBody?.message && typeof errorBody.message === 'string') {
        return errorBody.message;
    }

    // Format 2: { errors: [{ message: "error" }] } hoặc { errors: ["error1", "error2"] }
    if (errorBody?.errors && Array.isArray(errorBody.errors)) {
        const messages = errorBody.errors.map((e: any) => {
            if (typeof e === 'string') {
                return e;
            } else if (e?.message) {
                return e.message;
            } else if (e?.error) {
                return e.error;
            }
            return JSON.stringify(e);
        }).filter((msg: string) => msg);
        
        if (messages.length > 0) {
            return messages.join(', ');
        }
    }

    // Format 3: { error: "error message" }
    if (errorBody?.error && typeof errorBody.error === 'string') {
        return errorBody.error;
    }

    // Format 4: Response body là string trực tiếp
    if (typeof errorBody === 'string') {
        return errorBody;
    }

    // Format 5: { data: { message: "error" } }
    if (errorBody?.data?.message) {
        return errorBody.data.message;
    }

    return null;
}

/**
 * Error Interceptor
 * Xử lý lỗi HTTP một cách tập trung
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const router = inject(Router);
    const authService = inject(AuthService);
    const messageService = inject(MessageService, { optional: true });

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            // Handle 401 Unauthorized - Token expired or invalid
            if (error.status === 401) {
                authService.logout();
                if (messageService) {
                    messageService.add({
                        severity: 'error',
                        summary: 'Phiên đăng nhập đã hết hạn',
                        detail: 'Vui lòng đăng nhập lại',
                        life: 5000
                    });
                }
                router.navigate(['/auth/login']);
                return throwError(() => error);
            }

            // Handle 403 Forbidden - No permission
            if (error.status === 403) {
                if (messageService) {
                    messageService.add({
                        severity: 'warn',
                        summary: 'Không có quyền truy cập',
                        detail: 'Bạn không có quyền thực hiện thao tác này',
                        life: 5000
                    });
                }
            }

            // Handle 404 Not Found
            if (error.status === 404) {
                if (messageService) {
                    const errorMessage = extractErrorMessage(error) || 'Tài nguyên bạn yêu cầu không tồn tại';
                    messageService.add({
                        severity: 'warn',
                        summary: 'Không tìm thấy',
                        detail: errorMessage,
                        life: 5000
                    });
                }
            }

            // Handle 500 Server Error
            if (error.status >= 500) {
                if (messageService) {
                    const errorMessage = extractErrorMessage(error) || 'Đã xảy ra lỗi trên server. Vui lòng thử lại sau';
                    messageService.add({
                        severity: 'error',
                        summary: 'Lỗi Server',
                        detail: errorMessage,
                        life: 5000
                    });
                }
            }

            // Forward error để service có thể xử lý tiếp
            return throwError(() => error);
        })
    );
};

