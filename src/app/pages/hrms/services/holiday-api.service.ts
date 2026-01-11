import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { Holiday, HolidayResponse, CreateHolidayRequest, UpdateHolidayRequest } from '../../../core/models/holiday.model';

/**
 * Holiday API Service
 * Service chuyên biệt cho các API quản lý nghỉ lễ (Admin only)
 */
@Injectable({
    providedIn: 'root'
})
export class HolidayApiService {
    private apiService = inject(ApiService);

    // ========== Observable Methods ==========

    /**
     * Lấy danh sách ngày lễ (Admin)
     * @param year Năm để lọc (optional)
     * @param startDate Ngày bắt đầu (optional, dùng với endDate)
     * @param endDate Ngày kết thúc (optional, dùng với startDate)
     */
    getHolidays(year?: number, startDate?: string | Date, endDate?: string | Date): Observable<HolidayResponse[]> {
        const params: any = {};
        if (year) params.year = year;
        if (startDate) {
            const start = startDate instanceof Date ? startDate.toISOString().split('T')[0] : startDate;
            params.startDate = start;
        }
        if (endDate) {
            const end = endDate instanceof Date ? endDate.toISOString().split('T')[0] : endDate;
            params.endDate = end;
        }
        return this.apiService.get<HolidayResponse[]>('admin/holidays', Object.keys(params).length > 0 ? { params } : undefined);
    }

    /**
     * Thêm ngày lễ mới (Admin)
     */
    createHoliday(request: CreateHolidayRequest): Observable<HolidayResponse> {
        return this.apiService.post<HolidayResponse>('admin/holidays', request);
    }

    /**
     * Cập nhật ngày lễ (Admin)
     */
    updateHoliday(holidayId: number, request: UpdateHolidayRequest): Observable<HolidayResponse> {
        return this.apiService.put<HolidayResponse>(`admin/holidays/${holidayId}`, request);
    }

    /**
     * Xóa ngày lễ (Admin)
     */
    deleteHoliday(holidayId: number): Observable<void> {
        return this.apiService.delete<void>(`admin/holidays/${holidayId}`);
    }

    // ========== Async/Await Methods ==========

    /**
     * Lấy danh sách ngày lễ (Admin) - Async
     * @param year Năm để lọc (optional)
     * @param startDate Ngày bắt đầu (optional, dùng với endDate)
     * @param endDate Ngày kết thúc (optional, dùng với startDate)
     */
    async getHolidaysAsync(year?: number, startDate?: string | Date, endDate?: string | Date): Promise<HolidayResponse[]> {
        const params: any = {};
        if (year) params.year = year;
        if (startDate) {
            const start = startDate instanceof Date ? startDate.toISOString().split('T')[0] : startDate;
            params.startDate = start;
        }
        if (endDate) {
            const end = endDate instanceof Date ? endDate.toISOString().split('T')[0] : endDate;
            params.endDate = end;
        }
        return this.apiService.getAsync<HolidayResponse[]>('admin/holidays', Object.keys(params).length > 0 ? { params } : undefined);
    }

    /**
     * Thêm ngày lễ mới (Admin) - Async
     */
    async createHolidayAsync(request: CreateHolidayRequest): Promise<HolidayResponse> {
        return this.apiService.postAsync<HolidayResponse>('admin/holidays', request);
    }

    /**
     * Cập nhật ngày lễ (Admin) - Async
     */
    async updateHolidayAsync(holidayId: number, request: UpdateHolidayRequest): Promise<HolidayResponse> {
        return this.apiService.putAsync<HolidayResponse>(`admin/holidays/${holidayId}`, request);
    }

    /**
     * Xóa ngày lễ (Admin) - Async
     */
    async deleteHolidayAsync(holidayId: number): Promise<void> {
        return this.apiService.deleteAsync<void>(`admin/holidays/${holidayId}`);
    }
}

