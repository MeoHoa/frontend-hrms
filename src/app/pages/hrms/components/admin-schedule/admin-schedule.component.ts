import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { MessageService, ConfirmationService } from 'primeng/api';
import { DataViewModule } from 'primeng/dataview';
import { DialogModule } from 'primeng/dialog';
import { TextareaModule } from 'primeng/textarea';
import { TagModule } from 'primeng/tag';
import { ToolbarModule } from 'primeng/toolbar';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { InputTextModule } from 'primeng/inputtext';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { RippleModule } from 'primeng/ripple';
import { InputMaskModule } from 'primeng/inputmask';
import { MultiSelectModule } from 'primeng/multiselect';
import { DividerModule } from 'primeng/divider';
import { CheckboxModule } from 'primeng/checkbox';
import { PaginatorModule } from 'primeng/paginator';

import { ScheduleApiService } from '../../services/schedule-api.service';
import { EmployeeApiService } from '../../services/employee-api.service';
import { ScheduleResponse, CreateScheduleRequest, UpdateScheduleRequest, ScheduleStatus } from '../../../../core/models/schedule.model';
import { Employee, Department } from '../../../../core/models/employee.model';

@Component({
    selector: 'app-admin-schedule',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        CardModule,
        ToastModule,
        DataViewModule,
        DialogModule,
        TextareaModule,
        TagModule,
        ToolbarModule,
        InputIconModule,
        IconFieldModule,
        InputTextModule,
        ConfirmDialogModule,
        SelectModule,
        DatePickerModule,
        RippleModule,
        InputMaskModule,
        MultiSelectModule,
        DividerModule,
        CheckboxModule,
        PaginatorModule
    ],
    providers: [MessageService, ConfirmationService, DatePipe],
    template: `
        <p-toast />
        <p-confirmdialog [style]="{ width: '450px' }" />

        <p-toolbar styleClass="mb-6">
            <ng-template #start>
                <p-button 
                    label="Tạo lịch mới" 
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
                    (onClick)="deleteSelectedSchedules()" 
                    [disabled]="!selectedSchedules || selectedSchedules.length === 0" 
                />
            </ng-template>

            <ng-template #end>
                <div class="flex items-center gap-3">
                    <div class="flex items-center gap-2">
                        <label class="text-sm font-semibold whitespace-nowrap">Phòng ban:</label>
                        <p-select
                            [(ngModel)]="filterDepartmentId"
                            [options]="departmentOptions"
                            optionLabel="label"
                            optionValue="value"
                            placeholder="Tất cả"
                            [style]="{ 'min-width': '180px', 'width': '180px' }"
                            styleClass="text-sm"
                            (onChange)="onFilterChange()"
                            [loading]="loadingDepartments()"
                        />
                    </div>
                    <div class="flex items-center gap-2">
                        <label class="text-sm font-semibold whitespace-nowrap">Ngày:</label>
                        <p-datepicker
                            [(ngModel)]="filterDate"
                            dateFormat="dd/mm/yy"
                            [showIcon]="true"
                            [appendTo]="'body'"
                            (onSelect)="onFilterChange()"
                            [showClear]="true"
                            [style]="{ 'min-width': '150px', 'width': '150px' }"
                            styleClass="text-sm"
                            placeholder="Chọn ngày"
                        />
                    </div>
                </div>
            </ng-template>
        </p-toolbar>

        <div class="card">
            <div class="flex items-center justify-between gap-4 mb-4">
            <div class="flex items-center gap-3"></div>
                <div class="flex items-center gap-3">
                    <p-iconfield>
                        <p-inputicon styleClass="pi pi-search" />
                        <input 
                            pInputText 
                            type="text" 
                            [(ngModel)]="searchText"
                            (input)="onSearchChange()"
                            placeholder="Tìm kiếm..." 
                        />
                    </p-iconfield>
                    <p-button 
                        icon="pi pi-refresh" 
                        [text]="true"
                        [rounded]="true"
                        [title]="'Làm mới'"
                        (click)="loadSchedules()"
                        [loading]="loading()"
                    />
                </div>
            </div>

            <div *ngIf="loading()" class="flex items-center justify-center py-12">
                <i class="pi pi-spin pi-spinner text-4xl text-primary"></i>
            </div>

            <div *ngIf="!loading() && paginatedSchedules().length > 0" class="flex flex-col gap-4">
                <div *ngFor="let row of scheduleRows(); trackBy: trackByRowIndex" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div 
                        *ngFor="let schedule of row; trackBy: trackByScheduleId" 
                        class="p-4 border border-surface-200 dark:border-surface-700 rounded-lg bg-surface-0 dark:bg-surface-900 hover:shadow-md transition-shadow"
                    >
                        <div class="flex flex-col gap-3">
                            <div class="flex items-start justify-between gap-2">
                                <p-checkbox 
                                    [binary]="true"
                                    [ngModel]="isSelected(schedule)"
                                    (ngModelChange)="toggleSelection(schedule, $event)"
                                />
                                <div class="flex gap-1">
                                    <p-button 
                                        icon="pi pi-eye"
                                        severity="info"
                                        [rounded]="true" 
                                        [text]="true"
                                        [title]="'Xem chi tiết'"
                                        (click)="viewDetail(schedule); $event.stopPropagation()"
                                    />
                                    <p-button 
                                        icon="pi pi-pencil" 
                                        severity="warn"
                                        [rounded]="true" 
                                        [text]="true"
                                        (click)="editSchedule(schedule); $event.stopPropagation()" 
                                        [title]="'Chỉnh sửa'"
                                    />
                                    <p-button 
                                        icon="pi pi-trash" 
                                        severity="danger" 
                                        [rounded]="true" 
                                        [text]="true"
                                        (click)="deleteSchedule(schedule); $event.stopPropagation()" 
                                        [title]="'Xóa'"
                                    />
                                </div>
                            </div>
                            
                            <div class="flex flex-col gap-2">
                                <div class="flex items-center justify-between gap-2">
                                    <h3 class="text-lg font-semibold m-0 line-clamp-2 flex-1">{{ schedule.title }}</h3>
                                    <p-tag 
                                        *ngIf="schedule.status"
                                        [value]="getStatusLabel(schedule.status)"
                                        [severity]="getStatusSeverity(schedule.status)"
                                        [rounded]="true"
                                        class="text-xs"
                                    />
                                </div>
                                <p *ngIf="schedule.description" class="text-sm text-surface-600 m-0 line-clamp-2">
                                    {{ schedule.description }}
                                </p>

                                <p-divider class="my-2" />

                                <div class="flex items-start gap-3">
                                    <div class="flex-1 flex flex-col gap-2 text-sm">
                                        <div class="flex items-center gap-2">
                                            <i class="pi pi-clock text-primary"></i>
                                            <span class="font-medium">{{ formatTime(schedule.fromHour) }} - {{ formatTime(schedule.toHour) }}</span>
                                            <span class="text-surface-500 text-xs">({{ calculateDuration(schedule.fromHour, schedule.toHour) }})</span>
                                        </div>
                                        
                                        <div *ngIf="schedule.meetingRoom" class="flex items-center gap-2">
                                            <i class="pi pi-map-marker text-primary"></i>
                                            <span class="font-medium text-primary">{{ schedule.meetingRoom }}</span>
                                        </div>
                                        
                                        <div *ngIf="schedule.hostDepartmentName || schedule.departmentName" class="flex items-center gap-2">
                                            <i class="pi pi-building text-primary"></i>
                                            <span>{{ schedule.hostDepartmentName || schedule.departmentName }}</span>
                                        </div>
                                        
                                        <div *ngIf="schedule.hostEmployeeFullName || schedule.userFullName" class="flex items-center gap-2">
                                            <i class="pi pi-user text-primary"></i>
                                            <span class="font-medium">{{ schedule.hostEmployeeFullName || schedule.userFullName }}</span>
                                        </div>
                                        
                                        <div *ngIf="schedule.departments && schedule.departments.length > 0" class="flex flex-wrap gap-1 mt-1">
                                            <p-tag
                                                *ngFor="let dept of schedule.departments"
                                                [value]="dept.departmentName"
                                                severity="info"
                                                [rounded]="true"
                                                class="px-2 py-1 text-xs"
                                            />
                                        </div>
                                        
                                        <div *ngIf="schedule.employees && schedule.employees.length > 0" class="flex flex-wrap gap-1 mt-1">
                                            <p-tag
                                                *ngFor="let emp of schedule.employees"
                                                [value]="emp.employeeFullName"
                                                severity="success"
                                                [rounded]="true"
                                                class="px-2 py-1 text-xs"
                                            />
                                        </div>
                                    </div>
                                    
                                    <div class="flex flex-col items-center justify-center w-24 h-24 bg-primary/10 rounded-lg p-3 flex-shrink-0">
                                        <span class="text-3xl font-bold text-primary leading-none">{{ getDayOfMonth(schedule.workDate) }}</span>
                                        <span class="text-sm font-medium text-surface-600 mt-1">{{ getMonthName(schedule.workDate) }}</span>
                                        <span class="text-xs text-surface-500 mt-0.5">{{ getDayOfWeek(schedule.workDate) }}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div *ngIf="!loading() && paginatedSchedules().length === 0" class="text-center py-12">
                <div class="flex flex-col items-center gap-4">
                    <i class="pi pi-calendar text-6xl text-surface-400"></i>
                    <span class="text-lg text-surface-500">Không có lịch làm việc</span>
                </div>
            </div>

            <p-paginator
                [rows]="pageSize"
                [totalRecords]="totalRecords()"
                [first]="first()"
                [rowsPerPageOptions]="[9, 18, 27, 36]"
                (onPageChange)="onPageChange($event)"
                [showCurrentPageReport]="true"
                currentPageReportTemplate="Hiển thị {first} đến {last} trong tổng {totalRecords} lịch làm việc"
            ></p-paginator>
        </div>

        <!-- Create/Edit Schedule Dialog -->
        <p-dialog
            [(visible)]="scheduleDialog"
            [style]="{ width: '700px' }"
            [header]="scheduleDialogTitle"
            [modal]="true"
            [closable]="true"
        >
            <ng-template #content>
                <div class="flex flex-col gap-4">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div class="flex flex-col gap-2 md:col-span-2">
                            <label for="title" class="block font-bold mb-2">
                                Tiêu đề <span class="text-red-500">*</span>
                            </label>
                            <input
                                id="title"
                                type="text"
                                pInputText
                                [(ngModel)]="schedule.title"
                                placeholder="Nhập tiêu đề lịch làm việc"
                                required
                                [disabled]="saving"
                            />
                            <small class="text-red-500" *ngIf="submitted && !schedule.title">
                                Tiêu đề là bắt buộc.
                            </small>
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="date" class="block font-bold mb-2">
                                Ngày <span class="text-red-500">*</span>
                            </label>
                            <p-datepicker
                                id="date"
                                [(ngModel)]="scheduleDate"
                                dateFormat="dd/mm/yy"
                                [showIcon]="true"
                                [appendTo]="'body'"
                                placeholder="Chọn ngày"
                                [disabled]="saving"
                                required
                            />
                            <small class="text-red-500" *ngIf="submitted && !scheduleDate">
                                Ngày là bắt buộc.
                            </small>
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="fromHour" class="block font-bold mb-2">
                                Giờ bắt đầu <span class="text-red-500">*</span>
                            </label>
                            <p-inputmask
                                id="fromHour"
                                mask="99:99"
                                placeholder="HH:mm"
                                [(ngModel)]="schedule.fromHour"
                                [disabled]="saving"
                                required
                            />
                            <small class="text-red-500" *ngIf="submitted && !schedule.fromHour">
                                Giờ bắt đầu là bắt buộc.
                            </small>
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="toHour" class="block font-bold mb-2">
                                Giờ kết thúc <span class="text-red-500">*</span>
                            </label>
                            <p-inputmask
                                id="toHour"
                                mask="99:99"
                                placeholder="HH:mm"
                                [(ngModel)]="schedule.toHour"
                                [disabled]="saving"
                                required
                            />
                            <small class="text-red-500" *ngIf="submitted && !schedule.toHour">
                                Giờ kết thúc là bắt buộc.
                            </small>
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="meetingRoom" class="block font-bold mb-2">Phòng họp</label>
                            <input
                                id="meetingRoom"
                                type="text"
                                pInputText
                                [(ngModel)]="schedule.meetingRoom"
                                placeholder="Nhập tên phòng họp (ví dụ: Phòng họp A, Phòng 301)"
                                [disabled]="saving"
                            />
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="hostDepartmentId" class="block font-bold mb-2">
                                Phòng ban chủ trì <span class="text-red-500">*</span>
                            </label>
                            <p-select
                                id="hostDepartmentId"
                                [(ngModel)]="schedule.hostDepartmentId"
                                [options]="departments()"
                                optionLabel="departmentName"
                                optionValue="departmentId"
                                placeholder="Chọn phòng ban"
                                [disabled]="saving || loadingDepartments()"
                                required
                                (onChange)="onHostDepartmentChange()"
                            />
                            <small class="text-red-500" *ngIf="submitted && !schedule.hostDepartmentId">
                                Phòng ban chủ trì là bắt buộc.
                            </small>
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="hostEmployeeId" class="block font-bold mb-2">
                                Người chủ trì <span class="text-red-500">*</span>
                            </label>
                            <p-select
                                id="hostEmployeeId"
                                [(ngModel)]="schedule.hostEmployeeId"
                                [options]="hostEmployeeOptions"
                                optionLabel="label"
                                optionValue="value"
                                placeholder="Chọn nhân viên"
                                [disabled]="saving || loadingEmployees() || !schedule.hostDepartmentId"
                                required
                            />
                            <small class="text-red-500" *ngIf="submitted && !schedule.hostEmployeeId">
                                Người chủ trì là bắt buộc.
                            </small>
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="departmentIds" class="block font-bold mb-2">
                                Phòng ban tham gia
                            </label>
                            <p-multiselect
                                id="departmentIds"
                                [(ngModel)]="selectedDepartmentIds"
                                [options]="departments()"
                                optionLabel="departmentName"
                                optionValue="departmentId"
                                placeholder="Chọn phòng ban"
                                [disabled]="saving || loadingDepartments()"
                                display="chip"
                            />
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="employeeIds" class="block font-bold mb-2">
                                Nhân viên tham gia
                            </label>
                            <p-multiselect
                                id="employeeIds"
                                [(ngModel)]="selectedEmployeeIds"
                                [options]="participantEmployeeOptions"
                                optionLabel="label"
                                optionValue="value"
                                placeholder="Chọn nhân viên"
                                [disabled]="saving || loadingEmployees()"
                                display="chip"
                            />
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="status" class="block font-bold mb-2">
                                Trạng thái <span class="text-red-500">*</span>
                            </label>
                            <p-select
                                id="status"
                                [(ngModel)]="schedule.status"
                                [options]="statusOptions"
                                optionLabel="label"
                                optionValue="value"
                                placeholder="Chọn trạng thái"
                                [disabled]="saving"
                                required
                            />
                            <small class="text-red-500" *ngIf="submitted && !schedule.status">
                                Trạng thái là bắt buộc.
                            </small>
                        </div>

                        <div class="flex flex-col gap-2 md:col-span-2">
                            <label for="description" class="block font-bold mb-2">Mô tả</label>
                            <textarea
                                id="description"
                                pTextarea
                                [(ngModel)]="schedule.description"
                                rows="3"
                                placeholder="Nhập mô tả lịch làm việc..."
                                [disabled]="saving"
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
                    [disabled]="saving"
                />
                <p-button
                    label="Lưu"
                    icon="pi pi-check"
                    severity="success"
                    (onClick)="saveSchedule()"
                    [loading]="saving"
                />
            </ng-template>
        </p-dialog>

        <!-- Detail Dialog -->
        <p-dialog
            [(visible)]="detailDialog"
            [style]="{ width: '700px' }"
            [header]="'Chi tiết lịch làm việc'"
            [modal]="true"
            [closable]="true"
        >
            <ng-template #content>
                <div *ngIf="selectedSchedule" class="flex flex-col gap-6">
                    <div class="flex items-center gap-4">
                        <div class="flex flex-col items-center justify-center w-20 h-20 bg-primary/10 rounded-lg p-3">
                            <span class="text-2xl font-bold text-primary">{{ getDayOfMonth(selectedSchedule.workDate) }}</span>
                            <span class="text-xs text-surface-500">{{ getMonthName(selectedSchedule.workDate) }}</span>
                            <span class="text-xs text-surface-500">{{ getDayOfWeek(selectedSchedule.workDate) }}</span>
                        </div>
                        <div class="flex-1">
                            <h3 class="text-xl font-bold m-0 mb-2">{{ selectedSchedule.title }}</h3>
                            <p class="text-surface-600 m-0">{{ selectedSchedule.description || 'Không có mô tả' }}</p>
                        </div>
                    </div>

                    <p-divider />

                    <div class="grid grid-cols-1 gap-4">
                        <div class="flex items-center gap-3">
                            <i class="pi pi-calendar text-primary text-xl"></i>
                            <div class="flex flex-col">
                                <span class="text-sm text-surface-500">Ngày làm việc</span>
                                <span class="font-medium">{{ formatDate(selectedSchedule.workDate) }} ({{ getDayOfWeek(selectedSchedule.workDate) }})</span>
                            </div>
                        </div>

                        <div class="flex items-center gap-3">
                            <i class="pi pi-clock text-primary text-xl"></i>
                            <div class="flex flex-col">
                                <span class="text-sm text-surface-500">Thời gian</span>
                                <span class="font-medium">{{ formatTime(selectedSchedule.fromHour) }} - {{ formatTime(selectedSchedule.toHour) }}</span>
                                <span class="text-sm text-surface-500">({{ calculateDuration(selectedSchedule.fromHour, selectedSchedule.toHour) }})</span>
                            </div>
                        </div>

                        <div class="flex items-center gap-3" *ngIf="selectedSchedule.status">
                            <i class="pi pi-info-circle text-primary text-xl"></i>
                            <div class="flex flex-col">
                                <span class="text-sm text-surface-500">Trạng thái</span>
                                <p-tag 
                                    [value]="getStatusLabel(selectedSchedule.status)"
                                    [severity]="getStatusSeverity(selectedSchedule.status)"
                                    [rounded]="true"
                                />
                            </div>
                        </div>

                        <div class="flex items-center gap-3" *ngIf="selectedSchedule.meetingRoom">
                            <i class="pi pi-map-marker text-primary text-xl"></i>
                            <div class="flex flex-col">
                                <span class="text-sm text-surface-500">Phòng họp</span>
                                <span class="font-medium">{{ selectedSchedule.meetingRoom }}</span>
                            </div>
                        </div>

                        <div class="flex items-center gap-3" *ngIf="selectedSchedule.hostDepartmentName || selectedSchedule.departmentName">
                            <i class="pi pi-building text-primary text-xl"></i>
                            <div class="flex flex-col">
                                <span class="text-sm text-surface-500">Phòng ban chủ trì</span>
                                <span class="font-medium">{{ selectedSchedule.hostDepartmentName || selectedSchedule.departmentName }}</span>
                            </div>
                        </div>

                        <div class="flex items-center gap-3" *ngIf="selectedSchedule.hostEmployeeFullName || selectedSchedule.userFullName">
                            <i class="pi pi-user text-primary text-xl"></i>
                            <div class="flex flex-col">
                                <span class="text-sm text-surface-500">Người chủ trì</span>
                                <span class="font-medium">{{ selectedSchedule.hostEmployeeFullName || selectedSchedule.userFullName }}</span>
                                <span class="text-sm text-surface-500" *ngIf="selectedSchedule.hostEmployeeEmail || selectedSchedule.userEmail">
                                    {{ selectedSchedule.hostEmployeeEmail || selectedSchedule.userEmail }}
                                </span>
                            </div>
                        </div>

                        <div class="flex items-start gap-3" *ngIf="selectedSchedule.departments && selectedSchedule.departments.length > 0">
                            <i class="pi pi-building text-primary text-xl mt-1"></i>
                            <div class="flex flex-col flex-1">
                                <span class="text-sm text-surface-500 mb-2">Phòng ban tham gia</span>
                                <div class="flex flex-wrap gap-2">
                                    <p-tag
                                        *ngFor="let dept of selectedSchedule.departments"
                                        [value]="dept.departmentName"
                                        severity="info"
                                        [rounded]="true"
                                    />
                                </div>
                            </div>
                        </div>

                        <div class="flex items-start gap-3" *ngIf="selectedSchedule.employees && selectedSchedule.employees.length > 0">
                            <i class="pi pi-users text-primary text-xl mt-1"></i>
                            <div class="flex flex-col flex-1">
                                <span class="text-sm text-surface-500 mb-2">Nhân viên tham gia</span>
                                <div class="flex flex-wrap gap-2">
                                    <p-tag
                                        *ngFor="let emp of selectedSchedule.employees"
                                        [value]="emp.employeeFullName"
                                        severity="success"
                                        [rounded]="true"
                                    />
                                </div>
                            </div>
                        </div>

                        <div class="flex items-center gap-3" *ngIf="selectedSchedule.createdAt">
                            <i class="pi pi-info-circle text-primary text-xl"></i>
                            <div class="flex flex-col">
                                <span class="text-sm text-surface-500">Ngày tạo</span>
                                <span class="font-medium">{{ formatDateTime(selectedSchedule.createdAt) }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </ng-template>

            <ng-template #footer>
                <p-button
                    label="Đóng"
                    icon="pi pi-times"
                    (onClick)="detailDialog = false"
                />
            </ng-template>
        </p-dialog>
    `
})
export class AdminScheduleComponent implements OnInit {
    private scheduleApiService = inject(ScheduleApiService);
    private employeeApiService = inject(EmployeeApiService);
    private messageService = inject(MessageService);
    private confirmationService = inject(ConfirmationService);
    private datePipe = inject(DatePipe);

    schedules = signal<ScheduleResponse[]>([]);
    filteredSchedules = signal<ScheduleResponse[]>([]);
    paginatedSchedules = signal<ScheduleResponse[]>([]);
    scheduleRows = signal<ScheduleResponse[][]>([]);
    loading = signal<boolean>(false);
    loadingDepartments = signal<boolean>(false);
    loadingEmployees = signal<boolean>(false);
    selectedSchedules: ScheduleResponse[] = [];
    searchText: string = '';
    
    // Pagination
    first = signal<number>(0);
    pageSize = 9; // 3 items per row * 3 rows = 9 items per page
    totalRecords = signal<number>(0);
    
    // Filters
    filterDepartmentId: number | null = null;
    filterDate: Date | null = null;
    departmentOptions: { label: string; value: number | null }[] = [];
    
    // Departments and Employees
    departments = signal<Department[]>([]);
    employees = signal<Employee[]>([]);
    
    // Dialog states
    scheduleDialog = false;
    detailDialog = false;
    scheduleDialogTitle = 'Tạo lịch làm việc mới';
    selectedSchedule: ScheduleResponse | null = null;
    saving = false;
    submitted = false;
    
    // Form data
    schedule: CreateScheduleRequest = {
        date: '',
        title: '',
        description: '',
        fromHour: '',
        toHour: '',
        hostDepartmentId: 0,
        hostEmployeeId: 0,
        departmentIds: [],
        employeeIds: [],
        meetingRoom: '',
        status: ScheduleStatus.ACTIVE // Default status
    };
    scheduleDate: Date | null = null;
    selectedDepartmentIds: number[] = [];
    selectedEmployeeIds: number[] = [];
    editingScheduleId: number | null = null;
    
    // Employee options
    hostEmployeeOptions: { label: string; value: number }[] = [];
    participantEmployeeOptions: { label: string; value: number }[] = [];
    
    // Status options
    statusOptions: { label: string; value: ScheduleStatus }[] = [
        { label: 'Đang hoạt động', value: ScheduleStatus.ACTIVE },
        { label: 'Đã hủy', value: ScheduleStatus.CANCELLED },
        { label: 'Đã hoãn', value: ScheduleStatus.POSTPONED },
        { label: 'Đã hoàn thành', value: ScheduleStatus.COMPLETED }
    ];

    async ngOnInit() {
        // Set default filter date to today
        this.filterDate = new Date();
        
        await Promise.all([
            this.loadDepartments(),
            this.loadEmployees(),
            this.loadSchedules()
        ]);
    }

    async loadDepartments() {
        this.loadingDepartments.set(true);
        try {
            const depts = await this.employeeApiService.getDepartmentsAsync() as Department[];
            this.departments.set(depts);
            this.departmentOptions = [
                { label: 'Tất cả', value: null },
                ...depts.map((dept: Department) => ({
                    label: dept.departmentName,
                    value: typeof dept.departmentId === 'string' ? parseInt(dept.departmentId) : (dept.departmentId as number)
                }))
            ];
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải danh sách phòng ban',
                life: 5000
            });
        } finally {
            this.loadingDepartments.set(false);
        }
    }

    async loadEmployees() {
        this.loadingEmployees.set(true);
        try {
            const response = await this.employeeApiService.getMyDepartmentEmployeesAsync(0, 1000);
            const employeesList = response.content || [];
            this.employees.set(employeesList);
            
            // Build participant employee options
            this.participantEmployeeOptions = employeesList
                .filter(emp => emp.employeeId != null)
                .map(emp => {
                    const empId = typeof emp.employeeId === 'string'
                        ? parseInt(emp.employeeId)
                        : (emp.employeeId as number);
                    return {
                        label: `${emp.fullName}${emp.employeeId ? ` (${emp.employeeId})` : ''}`,
                        value: empId
                    };
                });
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải danh sách nhân viên',
                life: 5000
            });
        } finally {
            this.loadingEmployees.set(false);
        }
    }

    onHostDepartmentChange(resetEmployee: boolean = true) {
        // Filter employees by selected department
        if (this.schedule.hostDepartmentId) {
            this.hostEmployeeOptions = this.employees()
                .filter(emp => {
                    const deptId = typeof emp.departmentId === 'string'
                        ? parseInt(emp.departmentId)
                        : (emp.departmentId as number);
                    return deptId === this.schedule.hostDepartmentId && emp.employeeId != null;
                })
                .map(emp => {
                    const empId = typeof emp.employeeId === 'string'
                        ? parseInt(emp.employeeId)
                        : (emp.employeeId as number);
                    return {
                        label: `${emp.fullName}${emp.employeeId ? ` (${emp.employeeId})` : ''}`,
                        value: empId
                    };
                });
            
            // If editing and employeeId is not in the new options, keep it if it exists
            if (resetEmployee && (!this.schedule.hostEmployeeId || 
                !this.hostEmployeeOptions.some(opt => opt.value === this.schedule.hostEmployeeId))) {
                this.schedule.hostEmployeeId = 0;
            }
        } else {
            this.hostEmployeeOptions = [];
            if (resetEmployee) {
                this.schedule.hostEmployeeId = 0; // Reset selected employee
            }
        }
    }

    async loadSchedules() {
        this.loading.set(true);
        try {
            const departmentId = this.filterDepartmentId || undefined;
            const date = this.filterDate ? this.datePipe.transform(this.filterDate, 'yyyy-MM-dd') || undefined : undefined;
            
            const data = await this.scheduleApiService.getAllSchedulesAsync(departmentId, date);
            this.schedules.set(data);
            this.totalRecords.set(data.length);
            this.applyFilter();
            this.selectedSchedules = []; // Clear selection when reloading
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải danh sách lịch làm việc',
                life: 5000
            });
        } finally {
            this.loading.set(false);
        }
    }

    onFilterChange() {
        this.first.set(0); // Reset to first page when filter changes
        this.loadSchedules();
    }

    onSearchChange() {
        this.first.set(0); // Reset to first page when search changes
        this.applyFilter();
    }

    applyFilter() {
        let filtered = [...this.schedules()];

        // Apply search filter
        if (this.searchText.trim()) {
            const search = this.searchText.toLowerCase().trim();
            filtered = filtered.filter(schedule => {
                const title = (schedule.title || '').toLowerCase();
                const description = (schedule.description || '').toLowerCase();
                const hostDepartmentName = (schedule.hostDepartmentName || schedule.departmentName || '').toLowerCase();
                const hostEmployeeFullName = (schedule.hostEmployeeFullName || schedule.userFullName || '').toLowerCase();
                const meetingRoom = (schedule.meetingRoom || '').toLowerCase();
                
                return title.includes(search) ||
                       description.includes(search) ||
                       hostDepartmentName.includes(search) ||
                       hostEmployeeFullName.includes(search) ||
                       meetingRoom.includes(search);
            });
        }

        this.filteredSchedules.set(filtered);
        this.totalRecords.set(filtered.length);
        this.updatePaginatedData();
    }

    updatePaginatedData() {
        const start = this.first();
        const end = start + this.pageSize;
        const paginated = this.filteredSchedules().slice(start, end);
        this.paginatedSchedules.set(paginated);
        
        // Update rows for grid layout
        const rows: ScheduleResponse[][] = [];
        for (let i = 0; i < paginated.length; i += 3) {
            rows.push(paginated.slice(i, i + 3));
        }
        this.scheduleRows.set(rows);
    }

    onPageChange(event: any) {
        this.first.set(event.first);
        this.pageSize = event.rows;
        this.updatePaginatedData();
    }

    trackByRowIndex(index: number, row: ScheduleResponse[]): any {
        return index;
    }

    trackByScheduleId(index: number, schedule: ScheduleResponse): number {
        return schedule.workId;
    }

    isSelected(schedule: ScheduleResponse): boolean {
        return this.selectedSchedules.some(s => s.workId === schedule.workId);
    }

    toggleSelection(schedule: ScheduleResponse, checked: boolean) {
        if (checked) {
            if (!this.isSelected(schedule)) {
                this.selectedSchedules.push(schedule);
            }
        } else {
            this.selectedSchedules = this.selectedSchedules.filter(s => s.workId !== schedule.workId);
        }
    }

    openNew() {
        this.editingScheduleId = null;
        this.schedule = {
            date: '',
            title: '',
            description: '',
            fromHour: '',
            toHour: '',
            hostDepartmentId: 0,
            hostEmployeeId: 0,
            departmentIds: [],
            employeeIds: [],
            meetingRoom: '',
            status: ScheduleStatus.ACTIVE // Default status
        };
        this.scheduleDate = null;
        this.selectedDepartmentIds = [];
        this.selectedEmployeeIds = [];
        this.hostEmployeeOptions = [];
        this.submitted = false;
        this.scheduleDialogTitle = 'Tạo lịch làm việc mới';
        this.scheduleDialog = true;
    }

    editSchedule(schedule: ScheduleResponse) {
        this.editingScheduleId = schedule.workId;
        
        // Save current hostEmployeeId before loading options
        const currentHostEmployeeId = schedule.hostEmployeeId || 0;
        
        this.schedule = {
            date: '',
            title: schedule.title,
            description: schedule.description || '',
            fromHour: schedule.fromHour,
            toHour: schedule.toHour,
            hostDepartmentId: schedule.hostDepartmentId || 0,
            hostEmployeeId: currentHostEmployeeId,
            departmentIds: schedule.departments?.map(d => d.departmentId) || [],
            employeeIds: schedule.employees?.map(e => e.employeeId) || [],
            meetingRoom: schedule.meetingRoom || '',
            status: (schedule.status as ScheduleStatus) || ScheduleStatus.ACTIVE
        };
        this.scheduleDate = schedule.workDate ? (typeof schedule.workDate === 'string' ? new Date(schedule.workDate) : schedule.workDate) : null;
        this.selectedDepartmentIds = schedule.departments?.map(d => d.departmentId) || [];
        this.selectedEmployeeIds = schedule.employees?.map(e => e.employeeId) || [];
        
        // Load host employee options based on selected department (don't reset employee)
        if (this.schedule.hostDepartmentId) {
            this.onHostDepartmentChange(false); // Don't reset employee when editing
            
            // Verify the employee exists in the options, if not, set to 0
            if (this.schedule.hostEmployeeId && 
                !this.hostEmployeeOptions.some(opt => opt.value === this.schedule.hostEmployeeId)) {
                this.schedule.hostEmployeeId = 0;
            }
        } else {
            this.hostEmployeeOptions = [];
        }
        
        this.submitted = false;
        this.scheduleDialogTitle = 'Chỉnh sửa lịch làm việc';
        this.scheduleDialog = true;
    }

    hideDialog() {
        this.scheduleDialog = false;
        this.submitted = false;
    }

    async saveSchedule() {
        this.submitted = true;

        // Validation
        if (!this.schedule.title || !this.scheduleDate || !this.schedule.fromHour || 
            !this.schedule.toHour || !this.schedule.hostDepartmentId || !this.schedule.hostEmployeeId || !this.schedule.status) {
            return;
        }

        // Format date
        const formattedDate = this.datePipe.transform(this.scheduleDate, 'yyyy-MM-dd') || '';
        if (!formattedDate) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: 'Ngày không hợp lệ',
                life: 5000
            });
            return;
        }

        // Set selected IDs
        this.schedule.departmentIds = this.selectedDepartmentIds.length > 0 ? this.selectedDepartmentIds : undefined;
        this.schedule.employeeIds = this.selectedEmployeeIds.length > 0 ? this.selectedEmployeeIds : undefined;
        this.schedule.date = formattedDate;

        this.saving = true;
        try {
            if (this.editingScheduleId) {
                // Update existing schedule
                const updateRequest: UpdateScheduleRequest = {
                    date: this.schedule.date,
                    title: this.schedule.title,
                    description: this.schedule.description,
                    fromHour: this.schedule.fromHour,
                    toHour: this.schedule.toHour,
                    hostDepartmentId: this.schedule.hostDepartmentId,
                    hostEmployeeId: this.schedule.hostEmployeeId,
                    departmentIds: this.schedule.departmentIds,
                    employeeIds: this.schedule.employeeIds,
                    meetingRoom: this.schedule.meetingRoom,
                    status: this.schedule.status
                };
                await this.scheduleApiService.updateScheduleAsync(this.editingScheduleId, updateRequest);
                this.messageService.add({
                    severity: 'success',
                    summary: 'Thành công',
                    detail: 'Cập nhật lịch làm việc thành công!',
                    life: 3000
                });
            } else {
                // Create new schedule
                await this.scheduleApiService.createScheduleAsync(this.schedule);
                this.messageService.add({
                    severity: 'success',
                    summary: 'Thành công',
                    detail: 'Tạo lịch làm việc thành công!',
                    life: 3000
                });
            }
            this.hideDialog();
            await this.loadSchedules();
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || (this.editingScheduleId ? 'Không thể cập nhật lịch làm việc' : 'Không thể tạo lịch làm việc'),
                life: 5000
            });
        } finally {
            this.saving = false;
        }
    }

    deleteSchedule(schedule: ScheduleResponse) {
        this.confirmationService.confirm({
            message: `Bạn có chắc chắn muốn xóa lịch làm việc "${schedule.title}" vào ngày ${this.formatDate(schedule.workDate)} không?`,
            header: 'Xác nhận xóa',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-danger',
            accept: async () => {
                try {
                    await this.scheduleApiService.deleteScheduleAsync(schedule.workId);
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Thành công',
                        detail: 'Xóa lịch làm việc thành công!',
                        life: 3000
                    });
                    await this.loadSchedules();
                    this.selectedSchedules = []; // Clear selection
                } catch (error: any) {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Lỗi',
                        detail: error.message || 'Không thể xóa lịch làm việc',
                        life: 5000
                    });
                }
            }
        });
    }

    deleteSelectedSchedules() {
        if (!this.selectedSchedules || this.selectedSchedules.length === 0) return;

        const count = this.selectedSchedules.length;
        this.confirmationService.confirm({
            message: `Bạn có chắc chắn muốn xóa ${count} lịch làm việc đã chọn không?`,
            header: 'Xác nhận xóa hàng loạt',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-danger',
            accept: async () => {
                const schedulesToDelete = [...this.selectedSchedules];
                let successCount = 0;
                let errorCount = 0;
                const errors: string[] = [];

                for (const schedule of schedulesToDelete) {
                    try {
                        await this.scheduleApiService.deleteScheduleAsync(schedule.workId);
                        successCount++;
                    } catch (error: any) {
                        errorCount++;
                        errors.push(`${schedule.title}: ${error.message || 'Lỗi không xác định'}`);
                    }
                }

                if (successCount > 0) {
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Thành công',
                        detail: `Đã xóa thành công ${successCount} lịch làm việc${errorCount > 0 ? `, ${errorCount} lỗi` : ''}`,
                        life: 5000
                    });
                }

                if (errorCount > 0 && errors.length > 0) {
                    this.messageService.add({
                        severity: 'warn',
                        summary: 'Một số lịch làm việc không thể xóa',
                        detail: errors.slice(0, 3).join(', ') + (errors.length > 3 ? '...' : ''),
                        life: 7000
                    });
                }

                this.selectedSchedules = []; // Clear selection
                await this.loadSchedules();
            }
        });
    }

    viewDetail(schedule: ScheduleResponse) {
        this.selectedSchedule = schedule;
        this.detailDialog = true;
    }

    // Helper methods
    formatDate(date: string | Date | null | undefined): string {
        if (!date) return '-';
        return this.datePipe.transform(date, 'dd/MM/yyyy') || '-';
    }

    formatTime(time: string | null | undefined): string {
        if (!time) return '-';
        const timeStr = time.toString();
        if (timeStr.length >= 5) {
            return timeStr.substring(0, 5); // Get HH:mm
        }
        return timeStr;
    }

    formatDateTime(date: string | Date | null | undefined): string {
        if (!date) return '-';
        return this.datePipe.transform(date, 'dd/MM/yyyy HH:mm') || '-';
    }

    getDayOfWeek(date: string | Date | null | undefined): string {
        if (!date) return '';
        const d = date instanceof Date ? date : new Date(date);
        const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
        return days[d.getDay()];
    }

    getDayOfMonth(date: string | Date | null | undefined): string {
        if (!date) return '';
        const d = date instanceof Date ? date : new Date(date);
        return String(d.getDate()).padStart(2, '0');
    }

    getMonthName(date: string | Date | null | undefined): string {
        if (!date) return '';
        const d = date instanceof Date ? date : new Date(date);
        const months = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
            'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
        return months[d.getMonth()];
    }

    getStatusLabel(status: string | ScheduleStatus): string {
        switch (status) {
            case ScheduleStatus.ACTIVE:
                return 'Đang hoạt động';
            case ScheduleStatus.CANCELLED:
                return 'Đã hủy';
            case ScheduleStatus.POSTPONED:
                return 'Đã hoãn';
            case ScheduleStatus.COMPLETED:
                return 'Đã hoàn thành';
            default:
                return status || 'Chưa xác định';
        }
    }

    getStatusSeverity(status: string | ScheduleStatus): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
        switch (status) {
            case ScheduleStatus.ACTIVE:
                return 'success';
            case ScheduleStatus.CANCELLED:
                return 'danger';
            case ScheduleStatus.POSTPONED:
                return 'warn';
            case ScheduleStatus.COMPLETED:
                return 'info';
            default:
                return 'secondary';
        }
    }

    calculateDuration(fromHour: string, toHour: string): string {
        if (!fromHour || !toHour) return '-';
        
        try {
            const from = this.parseTime(fromHour);
            const to = this.parseTime(toHour);
            
            if (!from || !to) return '-';
            
            const diffMs = to.getTime() - from.getTime();
            const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
            const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
            
            if (diffHours > 0) {
                return diffMinutes > 0 ? `${diffHours} giờ ${diffMinutes} phút` : `${diffHours} giờ`;
            } else {
                return `${diffMinutes} phút`;
            }
        } catch {
            return '-';
        }
    }

    private parseTime(timeStr: string): Date | null {
        try {
            const parts = timeStr.split(':');
            if (parts.length >= 2) {
                const hours = parseInt(parts[0], 10);
                const minutes = parseInt(parts[1], 10);
                const date = new Date();
                date.setHours(hours, minutes, 0, 0);
                return date;
            }
            return null;
        } catch {
            return null;
        }
    }
}

