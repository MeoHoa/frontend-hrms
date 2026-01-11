import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { TimekeepingRecord } from '../../../core/models/timekeeping.model';
import { PaginatedResponse } from '../../../core/models/api-response.model';
import {
    ApproveTimekeepingRequest,
    RejectTimekeepingRequest,
    BatchApproveRequest,
    BatchRejectRequest,
    UpdateTimekeepingRequest,
    MarkErrorRequest,
    TimekeepingStatistics
} from '../../../core/models/admin-timekeeping.model';

/**
 * Admin Timekeeping API Service
 */
@Injectable({
    providedIn: 'root'
})
export class AdminTimekeepingApiService {
    private apiService = inject(ApiService);

    // ========== Observable Methods ==========

    /**
     * Lấy danh sách chấm công đang chờ duyệt
     */
    getPendingTimekeeping(page: number = 0, size: number = 10): Observable<PaginatedResponse<TimekeepingRecord>> {
        return this.apiService.getPaginated<TimekeepingRecord>('admin/timekeeping/pending', page, size);
    }

    /**
     * Lấy tất cả chấm công với filters
     */
    getAllTimekeeping(
        page: number = 0,
        size: number = 10,
        params?: {
            status?: string;
            workDate?: string;
            employeeId?: number;
            startDate?: string;
            endDate?: string;
        }
    ): Observable<PaginatedResponse<TimekeepingRecord>> {
        return this.apiService.getPaginated<TimekeepingRecord>('admin/timekeeping/all', page, size, { params });
    }

    /**
     * Lấy chi tiết một bản ghi chấm công
     */
    getTimekeepingById(recordId: string | number): Observable<TimekeepingRecord> {
        return this.apiService.get<TimekeepingRecord>(`admin/timekeeping/${recordId}`);
    }

    /**
     * Lấy danh sách chấm công có lỗi
     */
    getErrorTimekeeping(page: number = 0, size: number = 10): Observable<PaginatedResponse<TimekeepingRecord>> {
        return this.apiService.getPaginated<TimekeepingRecord>('admin/timekeeping/error', page, size);
    }

    /**
     * Lấy thống kê chấm công
     */
    getTimekeepingStats(): Observable<TimekeepingStatistics> {
        return this.apiService.get<TimekeepingStatistics>('admin/timekeeping/stats');
    }

    /**
     * Duyệt một bản ghi chấm công
     */
    approveTimekeeping(recordId: string | number, request?: ApproveTimekeepingRequest): Observable<TimekeepingRecord> {
        return this.apiService.put<TimekeepingRecord>(`admin/timekeeping/approve/${recordId}`, request || {});
    }

    /**
     * Duyệt nhiều bản ghi chấm công
     */
    batchApproveTimekeeping(request: BatchApproveRequest): Observable<TimekeepingRecord[]> {
        return this.apiService.post<TimekeepingRecord[]>('admin/timekeeping/batch-approve', request);
    }

    /**
     * Từ chối một bản ghi chấm công
     */
    rejectTimekeeping(recordId: string | number, request: RejectTimekeepingRequest): Observable<TimekeepingRecord> {
        return this.apiService.put<TimekeepingRecord>(`admin/timekeeping/reject/${recordId}`, request);
    }

    /**
     * Từ chối nhiều bản ghi chấm công
     */
    batchRejectTimekeeping(request: BatchRejectRequest): Observable<TimekeepingRecord[]> {
        return this.apiService.post<TimekeepingRecord[]>('admin/timekeeping/batch-reject', request);
    }

    /**
     * Sửa chữa bản ghi chấm công
     */
    updateTimekeeping(recordId: string | number, request: UpdateTimekeepingRequest): Observable<TimekeepingRecord> {
        return this.apiService.put<TimekeepingRecord>(`admin/timekeeping/${recordId}`, request);
    }

    /**
     * Đánh dấu bản ghi chấm công là lỗi
     */
    markErrorTimekeeping(recordId: string | number, request?: MarkErrorRequest): Observable<TimekeepingRecord> {
        return this.apiService.put<TimekeepingRecord>(`admin/timekeeping/${recordId}/mark-error`, request || {});
    }

    // ========== Async/Await Methods ==========

    /**
     * Lấy danh sách chấm công đang chờ duyệt (async/await)
     */
    async getPendingTimekeepingAsync(page: number = 0, size: number = 10): Promise<PaginatedResponse<TimekeepingRecord>> {
        return this.apiService.getPaginatedAsync<TimekeepingRecord>('admin/timekeeping/pending', page, size);
    }

    /**
     * Lấy tất cả chấm công với filters (async/await)
     */
    async getAllTimekeepingAsync(
        page: number = 0,
        size: number = 10,
        params?: {
            status?: string;
            workDate?: string;
            employeeId?: number;
            startDate?: string;
            endDate?: string;
        }
    ): Promise<PaginatedResponse<TimekeepingRecord>> {
        return this.apiService.getPaginatedAsync<TimekeepingRecord>('admin/timekeeping/all', page, size, { params });
    }

    /**
     * Lấy chi tiết một bản ghi chấm công (async/await)
     */
    async getTimekeepingByIdAsync(recordId: string | number): Promise<TimekeepingRecord> {
        return this.apiService.getAsync<TimekeepingRecord>(`admin/timekeeping/${recordId}`);
    }

    /**
     * Lấy danh sách chấm công có lỗi (async/await)
     */
    async getErrorTimekeepingAsync(page: number = 0, size: number = 10): Promise<PaginatedResponse<TimekeepingRecord>> {
        return this.apiService.getPaginatedAsync<TimekeepingRecord>('admin/timekeeping/error', page, size);
    }

    /**
     * Lấy thống kê chấm công (async/await)
     */
    async getTimekeepingStatsAsync(): Promise<TimekeepingStatistics> {
        return this.apiService.getAsync<TimekeepingStatistics>('admin/timekeeping/stats');
    }

    /**
     * Duyệt một bản ghi chấm công (async/await)
     */
    async approveTimekeepingAsync(recordId: string | number, request?: ApproveTimekeepingRequest): Promise<TimekeepingRecord> {
        return this.apiService.putAsync<TimekeepingRecord>(`admin/timekeeping/approve/${recordId}`, request || {});
    }

    /**
     * Duyệt nhiều bản ghi chấm công (async/await)
     */
    async batchApproveTimekeepingAsync(request: BatchApproveRequest): Promise<TimekeepingRecord[]> {
        return this.apiService.postAsync<TimekeepingRecord[]>('admin/timekeeping/batch-approve', request);
    }

    /**
     * Từ chối một bản ghi chấm công (async/await)
     */
    async rejectTimekeepingAsync(recordId: string | number, request: RejectTimekeepingRequest): Promise<TimekeepingRecord> {
        return this.apiService.putAsync<TimekeepingRecord>(`admin/timekeeping/reject/${recordId}`, request);
    }

    /**
     * Từ chối nhiều bản ghi chấm công (async/await)
     */
    async batchRejectTimekeepingAsync(request: BatchRejectRequest): Promise<TimekeepingRecord[]> {
        return this.apiService.postAsync<TimekeepingRecord[]>('admin/timekeeping/batch-reject', request);
    }

    /**
     * Sửa chữa bản ghi chấm công (async/await)
     */
    async updateTimekeepingAsync(recordId: string | number, request: UpdateTimekeepingRequest): Promise<TimekeepingRecord> {
        return this.apiService.putAsync<TimekeepingRecord>(`admin/timekeeping/${recordId}`, request);
    }

    /**
     * Đánh dấu bản ghi chấm công là lỗi (async/await)
     */
    async markErrorTimekeepingAsync(recordId: string | number, request?: MarkErrorRequest): Promise<TimekeepingRecord> {
        return this.apiService.putAsync<TimekeepingRecord>(`admin/timekeeping/${recordId}/mark-error`, request || {});
    }
}

