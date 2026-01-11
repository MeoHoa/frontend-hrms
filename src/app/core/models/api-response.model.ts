/**
 * Base API Response Model
 */
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    errors?: ApiError[];
    timestamp?: string;
}

/**
 * API Error Model
 */
export interface ApiError {
    field?: string;
    code?: string;
    message: string;
}

/**
 * Paginated Response Model
 */
export interface PaginatedResponse<T = any> {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
    first: boolean;
    last: boolean;
}

/**
 * API Request Options
 */
export interface ApiRequestOptions {
    params?: any;
    headers?: { [key: string]: string };
    reportProgress?: boolean;
    observe?: 'body' | 'events' | 'response';
    responseType?: 'json' | 'text' | 'blob' | 'arraybuffer';
}

