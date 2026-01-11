import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { RadioButtonModule } from 'primeng/radiobutton';
import { DatePickerModule } from 'primeng/datepicker';
import { InputNumberModule } from 'primeng/inputnumber';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule, Table } from 'primeng/table';
import { MessageService, ConfirmationService } from 'primeng/api';
import { FluidModule } from 'primeng/fluid';
import { EmployeeApiService } from '../../services/employee-api.service';
import { Employee, EmployeeRequest, Department } from '../../../../core/models/employee.model';
import { PaginatedResponse } from '../../../../core/models/api-response.model';
import { POSITION_OPTIONS, PositionOption, getPositionLabel } from '../../../../core/models/position.enum';

@Component({
    selector: 'app-employee-management',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        RippleModule,
        ToastModule,
        ToolbarModule,
        InputTextModule,
        TextareaModule,
        SelectModule,
        RadioButtonModule,
        DatePickerModule,
        InputNumberModule,
        DialogModule,
        TagModule,
        InputIconModule,
        IconFieldModule,
        ConfirmDialogModule,
        TableModule,
        FluidModule
    ],
    providers: [MessageService, ConfirmationService],
    template: `
        <p-toast />
        <p-confirmdialog [style]="{ width: '450px' }" />

        <p-toolbar styleClass="mb-6">
            <ng-template #start>
                <p-button 
                    label="Thêm nhân viên" 
                    icon="pi pi-plus" 
                    severity="success" 
                      [rounded]="true"
                    class="mr-2" 
                    (onClick)="openNew()" 
                />
                <p-button 
                    severity="danger" 
                    label="Xóa đã chọn" 
                    icon="pi pi-trash" 
                       [rounded]="true"
                    (onClick)="deleteSelectedEmployees()" 
                    [disabled]="!selectedEmployees || selectedEmployees.length === 0" 
                />
            </ng-template>

            <ng-template #end>
                <p-button 
                    label="Xuất Excel" 
                    icon="pi pi-upload" 
                    severity="info"
                    [rounded]="true"
                    [disabled]="!selectedEmployees || selectedEmployees.length === 0"
                    [title]="'Xuất Excel'"
                    (onClick)="exportCSV()"
                />
            </ng-template>
        </p-toolbar>

        <p-table
            #dt
            [value]="employees()"
            [rows]="10"
            [paginator]="true"
            [globalFilterFields]="['employeeId', 'fullName', 'email', 'phone', 'position', 'department']"
            [tableStyle]="{ 'min-width': '75rem' }"
            [(selection)]="selectedEmployees"
            [rowHover]="true"
            dataKey="employeeId"
            currentPageReportTemplate="Hiển thị {first} đến {last} trong tổng {totalRecords} nhân viên"
            [showCurrentPageReport]="true"
            [rowsPerPageOptions]="[10, 20, 30]"
            [loading]="loading()"
        >
            <ng-template #caption>
                <div class="flex items-center justify-between gap-4">
                    <h5 class="m-0">Quản lý nhân viên</h5>
                    <div class="flex items-center gap-3">
                        <p-iconfield>
                            <p-inputicon styleClass="pi pi-search" />
                            <input 
                                pInputText 
                                type="text" 
                                (input)="onGlobalFilter(dt, $event)" 
                                placeholder="Tìm kiếm..." 
                            />
                        </p-iconfield>
                        <p-button 
                            icon="pi pi-refresh" 
                            [text]="true"
                            [rounded]="true"
                            [title]="'Làm mới'"
                            (click)="loadEmployees()"
                            [loading]="loading()"
                        />
                    </div>
                </div>
            </ng-template>

            <ng-template #header>
                <tr>
                    <th style="width: 3rem">
                        <p-tableHeaderCheckbox />
                    </th>
                    <th pSortableColumn="employeeId" style="min-width: 12rem">
                        Mã NV
                        <p-sortIcon field="employeeId" />
                    </th>
                    <th pSortableColumn="fullName" style="min-width: 16rem">
                        Họ và tên
                        <p-sortIcon field="fullName" />
                    </th>
                    <th pSortableColumn="email" style="min-width: 16rem">
                        Email
                        <p-sortIcon field="email" />
                    </th>
                    <th style="min-width: 12rem">Số điện thoại</th>
                    <th style="min-width: 12rem">Chức vụ</th>
                    <th style="min-width: 12rem">Phòng ban</th>
                    <th pSortableColumn="status" style="min-width: 10rem">
                        Trạng thái
                        <p-sortIcon field="status" />
                    </th>
                    <th style="min-width: 12rem">Thao tác</th>
                </tr>
            </ng-template>

            <ng-template #body let-employee>    
                <tr>
                    <td style="width: 3rem">
                        <p-tableCheckbox [value]="employee" />
                    </td>
                    <td>{{ employee.employeeId || '-' }}</td>
                    <td>{{ employee.fullName }}</td>
                    <td>{{ employee.email }}</td>
                    <td>{{ employee.phone || '-' }}</td>
                    <td>{{ getPositionName(employee.positionId || employee.position) || '-' }}</td>
                    <td>{{ getDepartmentName(employee.departmentId) || employee.department || '-' }}</td>
                    <td>
                        <p-tag 
                            [value]="getStatusLabel(employee.status)" 
                            [severity]="getStatusSeverity(employee.status)" 
                        />
                    </td>
                    <td>
                        <p-button 
                            icon="pi pi-pencil" 
                            class="mr-2" 
                            [rounded]="true" 
                            [outlined]="true" 
                            (click)="editEmployee(employee)" 
                            [title]="'Chỉnh sửa'"
                        />
                        <p-button 
                            icon="pi pi-trash" 
                            severity="danger" 
                            [rounded]="true" 
                            [outlined]="true" 
                            (click)="deleteEmployee(employee)" 
                            [title]="'Xóa'"
                        />
                    </td>
                </tr>
            </ng-template>

            <ng-template #emptymessage>
                <tr>
                    <td colspan="9" class="text-center py-8">
                        <div class="flex flex-col items-center gap-4">
                            <i class="pi pi-inbox text-6xl text-surface-400"></i>
                            <span class="text-lg text-surface-500">Không có dữ liệu nhân viên</span>
                        </div>
                    </td>
                </tr>
            </ng-template>
        </p-table>

        <p-dialog 
            [(visible)]="employeeDialog" 
            [style]="{ width: '650px' }" 
            [header]="employeeDialogTitle" 
            [modal]="true"
            [closable]="true"
        >
            <ng-template #content>
                <div class="flex flex-col gap-6">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="flex flex-col gap-2">
                            <label for="fullName" class="block font-bold mb-2">
                                Họ và tên<span class="text-red-500">*</span>
                            </label>
                            <input 
                                type="text" 
                                pInputText 
                                id="fullName" 
                                [(ngModel)]="employee.fullName" 
                                required 
                                autofocus 
                                fluid 
                            />
                            <small class="text-red-500" *ngIf="submitted && !employee.fullName">
                                Họ tên là bắt buộc.
                            </small>
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="email" class="block font-bold mb-2">
                                Email <span class="text-red-500">*</span>
                            </label>
                            <input 
                                type="email" 
                                pInputText 
                                id="email" 
                                [(ngModel)]="employee.email" 
                                required 
                                fluid 
                            />
                            <small class="text-red-500" *ngIf="submitted && !employee.email">
                                Email là bắt buộc.
                            </small>
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="phone" class="block font-bold mb-2">Số điện thoại</label>
                            <input 
                                type="text" 
                                pInputText 
                                id="phone" 
                                [(ngModel)]="employee.phone" 
                                fluid 
                            />
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="dateOfBirth" class="block font-bold mb-2">Ngày sinh</label>
                            <p-datepicker 
                                id="dateOfBirth"
                                [(ngModel)]="employee.dateOfBirth"
                                [showIcon]="true"
                                fluid
                            />
                        </div>

                        <div class="flex flex-col gap-2">
                            <label class="block font-bold mb-2">Giới tính</label>
                            <div class="flex gap-4">
                                <div class="flex items-center gap-2">
                                    <p-radiobutton 
                                        id="gender1" 
                                        name="gender" 
                                        value="Male" 
                                        [(ngModel)]="employee.gender" 
                                    />
                                    <label for="gender1">Nam</label>
                                </div>
                                <div class="flex items-center gap-2">
                                    <p-radiobutton 
                                        id="gender2" 
                                        name="gender" 
                                        value="Female" 
                                        [(ngModel)]="employee.gender" 
                                    />
                                    <label for="gender2">Nữ</label>
                                </div>
                                <div class="flex items-center gap-2">
                                    <p-radiobutton 
                                        id="gender3" 
                                        name="gender" 
                                        value="Other" 
                                        [(ngModel)]="employee.gender" 
                                    />
                                    <label for="gender3">Khác</label>
                                </div>
                            </div>
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="departmentId" class="block font-bold mb-2">Phòng ban</label>
                            <p-select 
                                id="departmentId"
                                [(ngModel)]="employee.departmentId" 
                                [options]="departments()" 
                                optionLabel="departmentName" 
                                optionValue="departmentId" 
                                placeholder="Chọn phòng ban" 
                                fluid 
                            />
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="positionId" class="block font-bold mb-2">Chức vụ</label>
                            <p-select 
                                id="positionId"
                                [(ngModel)]="employee.position" 
                                [options]="positionOptions" 
                                optionLabel="label" 
                                optionValue="name" 
                                placeholder="Chọn chức vụ" 
                                fluid 
                            />
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="hireDate" class="block font-bold mb-2">Ngày vào làm</label>
                            <p-datepicker 
                                id="hireDate"
                                [(ngModel)]="employee.hireDate"
                                [showIcon]="true"
                                fluid
                            />
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="status" class="block font-bold mb-2">Trạng thái</label>
                            <p-select 
                                id="status"
                                [(ngModel)]="employee.status" 
                                [options]="statusOptions" 
                                optionLabel="label" 
                                optionValue="value" 
                                placeholder="Chọn trạng thái" 
                                fluid 
                            />
                        </div>

                        <div class="flex flex-col gap-2 md:col-span-2">
                            <label for="address" class="block font-bold mb-2">Địa chỉ</label>
                            <textarea 
                                id="address" 
                                pTextarea 
                                [(ngModel)]="employee.address" 
                                rows="3" 
                                cols="20" 
                                fluid
                            ></textarea>
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="idCard" class="block font-bold mb-2">CMND/CCCD</label>
                            <input 
                                type="text" 
                                pInputText 
                                id="idCard" 
                                [(ngModel)]="employee.idCard" 
                                fluid 
                            />
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="taxCode" class="block font-bold mb-2">Mã số thuế</label>
                            <input 
                                type="text" 
                                pInputText 
                                id="taxCode" 
                                [(ngModel)]="employee.taxCode" 
                                fluid 
                            />
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="bankAccount" class="block font-bold mb-2">Số tài khoản ngân hàng</label>
                            <input 
                                type="text" 
                                pInputText 
                                id="bankAccount" 
                                [(ngModel)]="employee.bankAccount" 
                                fluid 
                            />
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="bankName" class="block font-bold mb-2">Tên ngân hàng</label>
                            <input 
                                type="text" 
                                pInputText 
                                id="bankName" 
                                [(ngModel)]="employee.bankName" 
                                fluid 
                            />
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="emergencyContact" class="block font-bold mb-2">Người liên hệ khẩn cấp</label>
                            <input 
                                type="text" 
                                pInputText 
                                id="emergencyContact" 
                                [(ngModel)]="employee.emergencyContact" 
                                fluid 
                            />
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="emergencyPhone" class="block font-bold mb-2">Số điện thoại liên hệ khẩn cấp</label>
                            <input 
                                type="text" 
                                pInputText 
                                id="emergencyPhone" 
                                [(ngModel)]="employee.emergencyPhone" 
                                fluid 
                            />
                        </div>

                        <div class="flex flex-col gap-2 md:col-span-2">
                            <label for="notes" class="block font-bold mb-2">Ghi chú</label>
                            <textarea 
                                id="notes" 
                                pTextarea 
                                [(ngModel)]="employee.notes" 
                                rows="3" 
                                cols="20" 
                                fluid
                            ></textarea>
                        </div>
                    </div>
                </div>
            </ng-template>

            <ng-template #footer>
                <p-button 
                    label="Hủy" 
                    icon="pi pi-times" 
                    text 
                    (click)="hideDialog()" 
                />
                <p-button 
                    label="Lưu" 
                    icon="pi pi-check" 
                    (onClick)="saveEmployee()" 
                    [loading]="saving"
                />
            </ng-template>
        </p-dialog>
    `
})
export class EmployeeManagementComponent implements OnInit {
    @ViewChild('dt') dt!: Table;

    private employeeApiService = inject(EmployeeApiService);
    private messageService = inject(MessageService);
    private confirmationService = inject(ConfirmationService);

    employees = signal<Employee[]>([]);
    selectedEmployees: Employee[] = [];
    departments = signal<Department[]>([]);
    positionOptions = POSITION_OPTIONS; // Sử dụng enum thay vì gọi API
    loading = signal<boolean>(false);

    employeeDialog = false;
    employeeDialogTitle = '';
    submitted = false;
    saving = false;

    currentPage = 0;
    pageSize = 10;
    totalRecords = 0;

    employee: EmployeeRequest = {
        fullName: '',
        email: '',
        phone: '',
        status: 'Active'
    };

    currentEditingId: string | number | null = null;

    statusOptions = [
        { label: 'Đang làm việc', value: 'Active' },
        { label: 'Nghỉ việc', value: 'Inactive' },
        { label: 'Tạm nghỉ', value: 'Suspended' }
    ];

    async ngOnInit() {
        // Load departments trước để có dữ liệu mapping
        await this.loadDepartments();
        // Sau đó mới load employees để có thể map departmentId/positionId với tên
        await this.loadEmployees();
    }

    async loadEmployees() {
        this.loading.set(true);
        try {
            const response = await this.employeeApiService.getEmployeesAsync(this.currentPage, this.pageSize);
            this.employees.set(response.content || []);
            this.totalRecords = response.totalElements || 0;
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải danh sách nhân viên',
                life: 5000
            });
        } finally {
            this.loading.set(false);
        }
    }

    async loadDepartments() {
        try {
            const depts = await this.employeeApiService.getDepartmentsAsync();
            this.departments.set(depts);
        } catch (error: any) {
            console.error('Error loading departments:', error);
        }
    }


    openNew() {
        this.employee = {
            fullName: '',
            email: '',
            phone: '',
            status: 'Active'
        };
        this.currentEditingId = null;
        this.submitted = false;
        this.employeeDialog = true;
        this.employeeDialogTitle = 'Thêm nhân viên mới';
    }

    editEmployee(employee: Employee) {
        this.currentEditingId = employee.employeeId || null;
        const parsedDateOfBirth = this.parseDate(employee.dateOfBirth);
        const parsedHireDate = this.parseDate(employee.hireDate);
        
        // Nếu có position (string) nhưng không có positionId, map position thành positionId
        const positionId = employee.positionId || employee.position || undefined;
        
        this.employee = {
            fullName: employee.fullName,
            email: employee.email,
            phone: employee.phone || '',
            dateOfBirth: parsedDateOfBirth || undefined,
            gender: employee.gender || '',
            address: employee.address || '',
            position: positionId,
            departmentId: employee.departmentId,
            hireDate: parsedHireDate || undefined,
            status: employee.status || 'Active',
            idCard: employee.idCard || '',
            taxCode: employee.taxCode || '',
            bankAccount: employee.bankAccount || '',
            bankName: employee.bankName || '',
            emergencyContact: employee.emergencyContact || '',
            emergencyPhone: employee.emergencyPhone || '',
            notes: employee.notes || ''
        };
        this.submitted = false;
        this.employeeDialog = true;
        this.employeeDialogTitle = 'Chỉnh sửa nhân viên';
    }

    hideDialog() {
        this.employeeDialog = false;
        this.submitted = false;
        this.currentEditingId = null;
    }

    async saveEmployee() {
        this.submitted = true;

        if (!this.employee.fullName || !this.employee.email) {
            this.messageService.add({
                severity: 'warn',
                summary: 'Cảnh báo',
                detail: 'Vui lòng điền đầy đủ thông tin bắt buộc',
                life: 3000
            });
            return;
        }

        this.saving = true;
        try {
            const isEdit = !!this.currentEditingId;

            if (isEdit && this.currentEditingId) {
                await this.employeeApiService.updateEmployeeAsync(this.currentEditingId, this.employee);
                this.messageService.add({
                    severity: 'success',
                    summary: 'Thành công',
                    detail: 'Cập nhật nhân viên thành công',
                    life: 3000
                });
            } else {
                await this.employeeApiService.createEmployeeAsync(this.employee);
                this.messageService.add({
                    severity: 'success',
                    summary: 'Thành công',
                    detail: 'Thêm nhân viên mới thành công',
                    life: 3000
                });
            }

            this.hideDialog();
            await this.loadEmployees();
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể lưu thông tin nhân viên',
                life: 5000
            });
        } finally {
            this.saving = false;
        }
    }

    deleteEmployee(employee: Employee) {
        this.confirmationService.confirm({
            message: `Bạn có chắc chắn muốn xóa nhân viên "${employee.fullName}"?`,
            header: 'Xác nhận',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-danger',
            acceptLabel: 'Xóa',
            rejectLabel: 'Hủy',
            accept: async () => {
                try {
                    if (employee.employeeId) {
                        await this.employeeApiService.deleteEmployeeAsync(employee.employeeId);
                        this.messageService.add({
                            severity: 'success',
                            summary: 'Thành công',
                            detail: 'Xóa nhân viên thành công',
                            life: 3000
                        });
                        await this.loadEmployees();
                    }
                } catch (error: any) {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Lỗi',
                        detail: error.message || 'Không thể xóa nhân viên',
                        life: 5000
                    });
                }
            }
        });
    }

    deleteSelectedEmployees() {
        const selected = this.selectedEmployees;
        if (selected.length === 0) return;

        this.confirmationService.confirm({
            message: `Bạn có chắc chắn muốn xóa ${selected.length} nhân viên đã chọn?`,
            header: 'Xác nhận',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-danger',
            acceptLabel: 'Xóa',
            rejectLabel: 'Hủy',
            accept: async () => {
                try {
                    await Promise.all(
                        selected.map((emp: Employee) => emp.employeeId ? this.employeeApiService.deleteEmployeeAsync(emp.employeeId) : Promise.resolve())
                    );
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Thành công',
                        detail: `Đã xóa ${selected.length} nhân viên`,
                        life: 3000
                    });
                    this.selectedEmployees = [];
                    await this.loadEmployees();
                } catch (error: any) {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Lỗi',
                        detail: error.message || 'Không thể xóa nhân viên',
                        life: 5000
                    });
                }
            }
        });
    }

    onGlobalFilter(table: Table, event: Event) {
        const value = (event.target as HTMLInputElement).value;
        table.filterGlobal(value, 'contains');
    }

    exportCSV() {
        this.dt.exportCSV();
    }

    getStatusLabel(status?: string): string {
        switch (status) {
            case 'Active':
                return 'Đang làm việc';
            case 'Inactive':
                return 'Nghỉ việc';
            case 'Suspended':
                return 'Tạm nghỉ';
            default:
                return 'Không xác định';
        }
    }

    getStatusSeverity(status?: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | null | undefined {
        switch (status) {
            case 'Active':
                return 'success';
            case 'Inactive':
                return 'danger';
            case 'Suspended':
                return 'warn';
            default:
                return null;
        }
    }

    /**
     * Lấy tên phòng ban từ departmentId
     */
    getDepartmentName(departmentId?: string | number): string | null {
        if (!departmentId) return null;
        const dept = this.departments().find((d: Department) => d.departmentId == departmentId);
        return dept ? dept.departmentName : null;
    }

    /**
     * Lấy tên chức vụ từ positionId/positionName
     */
    getPositionName(positionId?: string | number | null): string | null {
        if (!positionId) return null;
        // positionId có thể là name của position
        return getPositionLabel(String(positionId));
    }

    /**
     * Parse date string hoặc Date object sang Date object
     */
    private parseDate(date: string | Date | null | undefined): Date | null {
        if (!date) return null;
        if (date instanceof Date) return date;
        if (typeof date === 'string') {
            const parsed = new Date(date);
            return isNaN(parsed.getTime()) ? null : parsed;
        }
        return null;
    }

    /**
     * Normalize status từ API (có thể là "Active", "active", "ACTIVE") sang format chuẩn
     */
    private normalizeStatus(status?: string | null): 'Active' | 'Inactive' | 'Suspended' | null {
        if (!status) return null;   
        const normalized = status.toUpperCase();
        if (normalized === 'Active') return 'Active';
        if (normalized === 'Inactive') return 'Inactive';
        if (normalized === 'Suspended') return 'Suspended';
        return null;
    }

}

