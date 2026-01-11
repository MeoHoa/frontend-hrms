import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { 
    TodayStatusResponse, 
    CheckInResponse, 
    CheckOutResponse, 
    TimekeepingRecord 
} from '../../../core/models/timekeeping.model';
import { PaginatedResponse } from '../../../core/models/api-response.model';

/**
 * Timekeeping API Service
 * Service chuyên biệt cho các API chấm công
 */
@Injectable({
    providedIn: 'root'
})
export class TimekeepingApiService {
    private apiService = inject(ApiService);

    // ========== Observable Methods ==========

    /**
     * Lấy trạng thái chấm công hôm nay
     */
    getTodayStatus(): Observable<TodayStatusResponse> {
        return this.apiService.get<TodayStatusResponse>('timekeeping/today-status');
    }

    /**
     * Check in
     */
    checkIn(status?: string): Observable<CheckInResponse> {
        const body: any = {};
        if (status) {
            body.status = status;
        }
        return this.apiService.post<CheckInResponse>('timekeeping/check-in', body);
    }

    /**
     * Check out
     */
    checkOut(status?: string): Observable<CheckOutResponse> {
        const body: any = {};
        if (status) {
            body.status = status;
        }
        return this.apiService.post<CheckOutResponse>('timekeeping/check-out', body);
    }

    /**
     * Lấy lịch sử chấm công cá nhân
     */
    getMyHistory(page: number = 0, size: number = 20, params?: any): Observable<PaginatedResponse<TimekeepingRecord>> {
        return this.apiService.getPaginated<TimekeepingRecord>('timekeeping/my-history', page, size, { params });
    }

    /**
     * Lấy lịch sử chấm công theo tháng/năm
     */
    getHistoryByMonth(year: number, month: number): Observable<TimekeepingRecord[]> {
        return this.apiService.get<TimekeepingRecord[]>(`timekeeping/history?year=${year}&month=${month}`);
    }

    // ========== Async/Await Methods ==========

    /**
     * Lấy trạng thái chấm công hôm nay (async/await)
     */
    async getTodayStatusAsync(): Promise<TodayStatusResponse> {
        return this.apiService.getAsync<TodayStatusResponse>('timekeeping/today-status');
    }

    /**
     * Check in (async/await)
     */
    async checkInAsync(status?: string): Promise<CheckInResponse> {
        const body: any = {};
        if (status) {
            body.status = status;
        }
        return this.apiService.postAsync<CheckInResponse>('timekeeping/check-in', body);
    }

    /**
     * Check out (async/await)
     */
    async checkOutAsync(status?: string): Promise<CheckOutResponse> {
        const body: any = {};
        if (status) {
            body.status = status;
        }
        return this.apiService.postAsync<CheckOutResponse>('timekeeping/check-out', body);
    }

    /**
     * Lấy lịch sử chấm công cá nhân (async/await)
     */
    async getMyHistoryAsync(page: number = 0, size: number = 20, params?: any): Promise<PaginatedResponse<TimekeepingRecord>> {
        return this.apiService.getPaginatedAsync<TimekeepingRecord>('timekeeping/my-history', page, size, params);
    }

    /**
     * Lấy lịch sử chấm công theo tháng/năm (async/await)
     */
    async getHistoryByMonthAsync(year: number, month: number): Promise<TimekeepingRecord[]> {
        return this.apiService.getAsync<TimekeepingRecord[]>(`timekeeping/my-history?year=${year}&month=${month}`);
    }

    /**
     * Cập nhật thông tin chấm công
     */
    updateTimekeeping(id: string | number, data: { reason?: string }): Observable<TimekeepingRecord> {
        return this.apiService.put<TimekeepingRecord>(`timekeeping/${id}`, data);
    }

    /**
     * Cập nhật thông tin chấm công (async/await)
     */
    async updateTimekeepingAsync(id: string | number, data: { reason?: string }): Promise<TimekeepingRecord> {
        return this.apiService.putAsync<TimekeepingRecord>(`timekeeping/${id}`, data);
    }
}

