import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { PaginatedResponse } from '../../../core/models/api-response.model';
import { Employee, EmployeeRequest, Department, Position } from '../../../core/models/employee.model';

/**
 * Employee API Service
 * Service chuyên biệt cho các API quản lý nhân viên
 */
@Injectable({
    providedIn: 'root'
})
export class EmployeeApiService {
    private apiService = inject(ApiService);

    // ========== Observable Methods ==========

    /**
     * Lấy danh sách nhân viên với pagination
     */
    getEmployees(page: number = 0, size: number = 10, params?: any): Observable<PaginatedResponse<Employee>> {
        return this.apiService.getPaginated<Employee>('admin/employees', page, size, { params });
    }

    /**
     * Tìm kiếm nhân viên
     */
    searchEmployees(keyword: string, page: number = 0, size: number = 10): Observable<PaginatedResponse<Employee>> {
        return this.apiService.getPaginated<Employee>('admin/employees/search', page, size, {
            params: { keyword }
        });
    }

    /**
     * Lấy thông tin nhân viên theo ID
     */
    getEmployeeById(id: string | number): Observable<Employee> {
        return this.apiService.get<Employee>(`admin/employees/${id}`);
    }

    /**
     * Tạo nhân viên mới
     */
    createEmployee(employee: EmployeeRequest): Observable<Employee> {
        return this.apiService.post<Employee>('admin/employees', employee);
    }

    /**
     * Cập nhật thông tin nhân viên
     */
    updateEmployee(id: string | number, employee: EmployeeRequest): Observable<Employee> {
        return this.apiService.put<Employee>(`admin/employees/${id}`, employee);
    }

    /**
     * Xóa nhân viên
     */
    deleteEmployee(id: string | number): Observable<void> {
        return this.apiService.delete<void>(`admin/employees/${id}`);
    }

    /**
     * Lấy danh sách nhân viên trong phòng ban của tôi (Admin)
     */
    getMyDepartmentEmployees(page: number = 0, size: number = 100, search?: string): Observable<PaginatedResponse<Employee>> {
        const params: any = {};
        if (search) params.search = search;
        return this.apiService.getPaginated<Employee>('admin/employees/my-department', page, size, { params });
    }

    /**
     * Lấy danh sách phòng ban
     */
    getDepartments(): Observable<Department[]> {
        return this.apiService.get<Department[]>('admin/departments');
    }

    /**
     * Lấy danh sách chức vụ
     */
    getPositions(): Observable<Position[]> {
        return this.apiService.get<Position[]>('positions');
    }

    /**
     * Upload avatar nhân viên
     */
    uploadAvatar(employeeId: string | number, file: File): Observable<{ avatar: string }> {
        return this.apiService.uploadFile<{ avatar: string }>(`admin/employees/${employeeId}/avatar`, file);
    }

    // ========== Async/Await Methods ==========

    /**
     * Lấy danh sách nhân viên với pagination (async/await)
     */
    async getEmployeesAsync(page: number = 0, size: number = 10, params?: any): Promise<PaginatedResponse<Employee>> {
        return this.apiService.getPaginatedAsync<Employee>('admin/employees', page, size, { params });
    }

    /**
     * Tìm kiếm nhân viên (async/await)
     */
    async searchEmployeesAsync(keyword: string, page: number = 0, size: number = 10): Promise<PaginatedResponse<Employee>> {
        return this.apiService.getPaginatedAsync<Employee>('admin/employees/search', page, size, {
            params: { keyword }
        });
    }

    /**
     * Lấy thông tin nhân viên theo ID (async/await)
     */
    async getEmployeeByIdAsync(id: string | number): Promise<Employee> {
        return this.apiService.getAsync<Employee>(`admin/employees/${id}`);
    }

    /**
     * Tạo nhân viên mới (async/await)
     */
    async createEmployeeAsync(employee: EmployeeRequest): Promise<Employee> {
        return this.apiService.postAsync<Employee>('admin/employees', employee);
    }

    /**
     * Cập nhật thông tin nhân viên (async/await)
     */
    async updateEmployeeAsync(id: string | number, employee: EmployeeRequest): Promise<Employee> {
        return this.apiService.putAsync<Employee>(`admin/employees/${id}`, employee);
    }

    /**
     * Xóa nhân viên (async/await)
     */
    async deleteEmployeeAsync(id: string | number): Promise<void> {
        return this.apiService.deleteAsync<void>(`admin/employees/${id}`);
    }

    /**
     * Lấy danh sách nhân viên trong phòng ban của tôi (Admin) - Async/Await
     */
    async getMyDepartmentEmployeesAsync(page: number = 0, size: number = 100, search?: string): Promise<PaginatedResponse<Employee>> {
        const params: any = {};
        if (search) params.search = search;
        return this.apiService.getPaginatedAsync<Employee>('admin/employees/my-department', page, size, params);
    }

    /**
     * Lấy danh sách phòng ban (async/await)
     */
    async getDepartmentsAsync(): Promise<any> {
        return this.apiService.getAsync<any>('admin/departments');
    }

    /**
     * Lấy danh sách chức vụ (async/await)
     */
    async getPositionsAsync(): Promise<Position[]> {
        return this.apiService.getAsync<Position[]>('positions');
    }

    /**
     * Upload avatar nhân viên (async/await)
     */
    async uploadAvatarAsync(employeeId: string | number, file: File): Promise<{ avatar: string }> {
        return this.apiService.uploadFileAsync<{ avatar: string }>(`admin/employees/${employeeId}/avatar`, file);
    }
}

