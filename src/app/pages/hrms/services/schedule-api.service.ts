import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { ScheduleResponse, CreateScheduleRequest, UpdateScheduleRequest } from '../../../core/models/schedule.model';

/**
 * Schedule API Service
 * Service chuyên biệt cho các API lịch làm việc
 */
@Injectable({
    providedIn: 'root'
})
export class ScheduleApiService {
    private apiService = inject(ApiService);

    // ========== Observable Methods ==========

    /**
     * Lấy lịch làm việc cá nhân
     */
    getMySchedule(month?: number, year?: number): Observable<ScheduleResponse[]> {
        const params: any = {};
        if (month) params.month = month;
        if (year) params.year = year;
        return this.apiService.get<ScheduleResponse[]>('schedules/my-schedule', Object.keys(params).length > 0 ? { params } : undefined);
    }

    // ========== Admin Methods (Observable) ==========

    /**
     * Tạo lịch làm việc mới (Admin)
     */
    createSchedule(request: CreateScheduleRequest): Observable<ScheduleResponse> {
        return this.apiService.post<ScheduleResponse>('admin/schedules', request);
    }

    /**
     * Lấy danh sách lịch làm việc của tất cả nhân viên (Admin)
     */
    getAllSchedules(departmentId?: number, date?: string): Observable<ScheduleResponse[]> {
        const params: any = {};
        if (departmentId) params.departmentId = departmentId;
        if (date) params.date = date;
        return this.apiService.get<ScheduleResponse[]>('admin/schedules/all-employees', Object.keys(params).length > 0 ? { params } : undefined);
    }

    /**
     * Cập nhật lịch làm việc (Admin)
     */
    updateSchedule(workId: number, request: UpdateScheduleRequest): Observable<ScheduleResponse> {
        return this.apiService.put<ScheduleResponse>(`admin/schedules/${workId}`, request);
    }

    /**
     * Xóa lịch làm việc (Admin)
     */
    deleteSchedule(workId: number): Observable<void> {
        return this.apiService.delete<void>(`admin/schedules/${workId}`);
    }

    // ========== Async/Await Methods ==========

    /**
     * Lấy lịch làm việc cá nhân (async/await)
     */
    async getMyScheduleAsync(month?: number, year?: number): Promise<ScheduleResponse[]> {
        const params: any = {};
        if (month) params.month = month;
        if (year) params.year = year;
        return this.apiService.getAsync<ScheduleResponse[]>('schedules/my-schedule', Object.keys(params).length > 0 ? { params } : undefined);
    }

    // ========== Admin Methods (Async/Await) ==========

    /**
     * Tạo lịch làm việc mới (Admin) - Async/Await
     */
    async createScheduleAsync(request: CreateScheduleRequest): Promise<ScheduleResponse> {
        return this.apiService.postAsync<ScheduleResponse>('admin/schedules', request);
    }

    /**
     * Lấy danh sách lịch làm việc của tất cả nhân viên (Admin) - Async/Await
     */
    async getAllSchedulesAsync(departmentId?: number, date?: string): Promise<ScheduleResponse[]> {
        const params: any = {};
        if (departmentId) params.departmentId = departmentId;
        if (date) params.date = date;
        return this.apiService.getAsync<ScheduleResponse[]>('admin/schedules/all-employees', Object.keys(params).length > 0 ? { params } : undefined);
    }

    /**
     * Cập nhật lịch làm việc (Admin) - Async/Await
     */
    async updateScheduleAsync(workId: number, request: UpdateScheduleRequest): Promise<ScheduleResponse> {
        return this.apiService.putAsync<ScheduleResponse>(`admin/schedules/${workId}`, request);
    }

    /**
     * Xóa lịch làm việc (Admin) - Async/Await
     */
    async deleteScheduleAsync(workId: number): Promise<void> {
        return this.apiService.deleteAsync<void>(`admin/schedules/${workId}`);
    }
}

