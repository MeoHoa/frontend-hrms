import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { 
    LeaveRequest, 
    CreateLeaveRequestRequest,
    UpdateLeaveRequestRequest,
    LeaveRequestResponse,
    RejectLeaveRequestRequest,
    LeaveType 
} from '../../../core/models/leave-request.model';
import { PaginatedResponse } from '../../../core/models/api-response.model';

/**
 * Leave Request API Service
 * Service chuyên biệt cho các API đăng ký nghỉ phép
 */
@Injectable({
    providedIn: 'root'
})
export class LeaveRequestApiService {
    private apiService = inject(ApiService);

    // ========== Observable Methods ==========

    /**
     * Lấy danh sách loại nghỉ phép
     */
    getLeaveTypes(): Observable<LeaveType[]> {
        return this.apiService.get<LeaveType[]>('categories/leavetypes');
    }

    /**
     * Tạo đơn xin nghỉ phép mới
     */
    createLeaveRequest(request: CreateLeaveRequestRequest): Observable<LeaveRequestResponse> {
        return this.apiService.post<LeaveRequestResponse>('leave-requests', request);
    }

    /**
     * Lấy lịch sử đơn nghỉ phép của nhân viên
     */
    getMyRequests(status?: string, year?: number, month?: number): Observable<LeaveRequestResponse[]> {
        const params: any = {};
        if (status) params.status = status;
        if (year) params.year = year;
        if (month) params.month = month;
        return this.apiService.get<LeaveRequestResponse[]>('leave-requests/my-requests', Object.keys(params).length > 0 ? { params } : undefined);
    }

    /**
     * Cập nhật đơn nghỉ phép
     */
    updateLeaveRequest(requestId: number, request: UpdateLeaveRequestRequest): Observable<LeaveRequestResponse> {
        return this.apiService.put<LeaveRequestResponse>(`leave-requests/${requestId}`, request);
    }

    /**
     * Xóa/Hủy đơn nghỉ phép
     */
    deleteLeaveRequest(requestId: number): Observable<any> {
        return this.apiService.delete(`leave-requests/${requestId}`);
    }

    /**
     * Hủy đơn nghỉ phép (alias for deleteLeaveRequest)
     */
    cancelLeaveRequest(requestId: number): Observable<any> {
        return this.deleteLeaveRequest(requestId);
    }

    // ========== Async/Await Methods ==========

    /**
     * Lấy danh sách loại nghỉ phép (async/await)
     */
    async getLeaveTypesAsync(): Promise<LeaveType[]> {
        return this.apiService.getAsync<LeaveType[]>('categories/leavetypes');
    }

    /**
     * Tạo đơn xin nghỉ phép mới (async/await)
     */
    async createLeaveRequestAsync(request: CreateLeaveRequestRequest): Promise<LeaveRequestResponse> {
        return this.apiService.postAsync<LeaveRequestResponse>('leave-requests', request);
    }

    /**
     * Lấy lịch sử đơn nghỉ phép của nhân viên (async/await)
     */
    async getMyRequestsAsync(status?: string, year?: number, month?: number): Promise<LeaveRequestResponse[]> {
        const params: any = {};
        if (status) params.status = status;
        if (year) params.year = year;
        if (month) params.month = month;
        return this.apiService.getAsync<LeaveRequestResponse[]>('leave-requests/my-requests', Object.keys(params).length > 0 ? { params } : undefined);
    }

    /**
     * Cập nhật đơn nghỉ phép (async/await)
     */
    async updateLeaveRequestAsync(requestId: number, request: UpdateLeaveRequestRequest): Promise<LeaveRequestResponse> {
        return this.apiService.putAsync<LeaveRequestResponse>(`leave-requests/${requestId}`, request);
    }

    /**
     * Xóa/Hủy đơn nghỉ phép (async/await)
     */
    async deleteLeaveRequestAsync(requestId: number): Promise<any> {
        return this.apiService.deleteAsync(`leave-requests/${requestId}`);
    }

    /**
     * Hủy đơn nghỉ phép (async/await - alias for deleteLeaveRequestAsync)
     */
    async cancelLeaveRequestAsync(requestId: number): Promise<any> {
        return this.deleteLeaveRequestAsync(requestId);
    }

    // ========== Admin Methods ==========

    /**
     * Lấy danh sách tất cả đơn nghỉ phép (Admin) - Observable
     */
    getAllLeaveRequests(
        page: number = 0, 
        size: number = 10,
        status?: string,
        employeeId?: number,
        leaveTypeId?: number,
        month?: number,
        year?: number
    ): Observable<PaginatedResponse<LeaveRequestResponse>> {
        const params: any = {};
        if (status) params.status = status;
        if (employeeId) params.employeeId = employeeId;
        if (leaveTypeId) params.leaveTypeId = leaveTypeId;
        if (month) params.month = month;
        if (year) params.year = year;
        return this.apiService.getPaginated<LeaveRequestResponse>('admin/leave-requests/all', page, size, { params });
    }

    /**
     * Lấy danh sách đơn nghỉ phép chờ duyệt (Admin) - Observable
     */
    getPendingLeaveRequests(page: number = 0, size: number = 10): Observable<PaginatedResponse<LeaveRequestResponse>> {
        return this.apiService.getPaginated<LeaveRequestResponse>('admin/leave-requests/pending', page, size);
    }

    /**
     * Duyệt đơn nghỉ phép (Admin) - Observable
     */
    approveLeaveRequest(requestId: number): Observable<LeaveRequestResponse> {
        return this.apiService.put<LeaveRequestResponse>(`admin/leave-requests/approve/${requestId}`, {});
    }

    /**
     * Từ chối đơn nghỉ phép (Admin) - Observable
     */
    rejectLeaveRequest(requestId: number, request: RejectLeaveRequestRequest): Observable<LeaveRequestResponse> {
        return this.apiService.put<LeaveRequestResponse>(`admin/leave-requests/reject/${requestId}`, request);
    }

    /**
     * Lấy danh sách tất cả đơn nghỉ phép (Admin) - Async/Await
     */
    async getAllLeaveRequestsAsync(
        page: number = 0, 
        size: number = 10,
        status?: string,
        employeeId?: number,
        leaveTypeId?: number,
        month?: number,
        year?: number
    ): Promise<PaginatedResponse<LeaveRequestResponse>> {
        const params: any = {};
        if (status) params.status = status;
        if (employeeId) params.employeeId = employeeId;
        if (leaveTypeId) params.leaveTypeId = leaveTypeId;
        if (month) params.month = month;
        if (year) params.year = year;
        return this.apiService.getPaginatedAsync<LeaveRequestResponse>('admin/leave-requests/all', page, size, { params });
    }

    /**
     * Lấy danh sách đơn nghỉ phép chờ duyệt (Admin) - Async/Await
     */
    async getPendingLeaveRequestsAsync(page: number = 0, size: number = 10): Promise<PaginatedResponse<LeaveRequestResponse>> {
        return this.apiService.getPaginatedAsync<LeaveRequestResponse>('admin/leave-requests/pending', page, size);
    }

    /**
     * Duyệt đơn nghỉ phép (Admin) - Async/Await
     */
    async approveLeaveRequestAsync(requestId: number): Promise<LeaveRequestResponse> {
        return this.apiService.putAsync<LeaveRequestResponse>(`admin/leave-requests/approve/${requestId}`, {});
    }

    /**
     * Từ chối đơn nghỉ phép (Admin) - Async/Await
     */
    async rejectLeaveRequestAsync(requestId: number, request: RejectLeaveRequestRequest): Promise<LeaveRequestResponse> {
        return this.apiService.putAsync<LeaveRequestResponse>(`admin/leave-requests/reject/${requestId}`, request);
    }
}

