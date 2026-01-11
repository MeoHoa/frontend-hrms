import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { TextareaModule } from 'primeng/textarea';
import { TagModule } from 'primeng/tag';
import { ToolbarModule } from 'primeng/toolbar';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { InputTextModule } from 'primeng/inputtext';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TabsModule } from 'primeng/tabs';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { RippleModule } from 'primeng/ripple';
import { AdminTimekeepingApiService } from '../../services/admin-timekeeping-api.service';
import { EmployeeApiService } from '../../services/employee-api.service';
import { TimekeepingRecord } from '../../../../core/models/timekeeping.model';
import { Employee } from '../../../../core/models/employee.model';
import { PaginatedResponse } from '../../../../core/models/api-response.model';
import {
    ApproveTimekeepingRequest,
    RejectTimekeepingRequest,
    BatchApproveRequest,
    BatchRejectRequest,
    UpdateTimekeepingRequest,
    MarkErrorRequest,
    AdminTimekeepingStatus
} from '../../../../core/models/admin-timekeeping.model';

interface EmployeeTimekeepingGroup {
    key: string;
    employeeId: string | number;
    employeeFullName: string;
    employeeEmail: string;
    records: TimekeepingRecord[];
}

interface ExpandedRows {
    [key: string]: boolean;
}

@Component({
    selector: 'app-admin-timekeeping',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        CardModule,
        ToastModule,
        TableModule,
        DialogModule,
        TextareaModule,
        TagModule,
        ToolbarModule,
        InputIconModule,
        IconFieldModule,
        InputTextModule,
        ConfirmDialogModule,
        TabsModule,
        SelectModule,
        DatePickerModule,
        RippleModule
    ],
    providers: [MessageService, ConfirmationService, DatePipe],
    template: `
        <p-toast />
        <p-confirmdialog [style]="{ width: '450px' }" />

        <div class="card">
            <div class="mb-6 flex items-center justify-between">
                <h2 class="text-2xl font-bold m-0">Quản lý chấm công</h2>
            </div>
            <p-tabs [value]="activeTabIndex">
                <p-tablist>
                    <p-tab [value]="0">Danh sách chấm công</p-tab>
                    <p-tab [value]="1">Duyệt đơn</p-tab>
                </p-tablist>

                <p-tabpanels>
                    <!-- Tab 1: Danh sách chấm công -->
                    <p-tabpanel [value]="0">
                        <div class="card">
                            <p-table
                                #dtAll
                                [value]="employeeGroups()"
                                [loading]="loadingAll()"
                                [tableStyle]="{ 'min-width': '70rem' }"
                                [paginator]="true"
                                [rows]="pageSizeAll"
                                [first]="firstAll()"
                                [totalRecords]="totalRecordsAll()"
                                (onPage)="onPageChangeAll($event)"
                                [expandedRowKeys]="expandedRows"
                                dataKey="key"
                            >
                                <ng-template #caption>
                                    <div class="flex flex-wrap items-center justify-between gap-4 mb-4">
                                        <div class="flex items-center gap-2">
                                            <label class="text-sm font-semibold whitespace-nowrap">Nhân viên:</label>
                                            <p-select 
                                                [(ngModel)]="filterEmployeeId" 
                                                [options]="employeeOptions" 
                                                optionLabel="label" 
                                                optionValue="value"
                                                placeholder="Tất cả"
                                                [style]="{ 'width': '150px' }"
                                                (onChange)="onFilterChange()"
                                                [loading]="loadingEmployees()"
                                            />
                                        </div>
                                        <div class="flex items-center gap-2">
                                            <label class="text-sm font-semibold whitespace-nowrap">Trạng thái:</label>
                                            <p-select 
                                                [(ngModel)]="filterStatus" 
                                                [options]="statusOptions" 
                                                optionLabel="label" 
                                                optionValue="value"
                                                placeholder="Tất cả"
                                                [style]="{ 'width': '100px' }"
                                                (onChange)="onFilterChange()"
                                            />
                                        </div>
                                        <div class="flex items-center gap-2">
                                            <label class="text-sm font-semibold whitespace-nowrap">Tháng/Năm:</label>
                                            <p-datepicker 
                                                [(ngModel)]="filterMonthYear" 
                                                view="month" 
                                                dateFormat="mm/yy"
                                                [showIcon]="true"
                                                [appendTo]="'body'"
                                                (onSelect)="onFilterChange()"
                                                [style]="{ 'width': '150px' }"
                                            />
                                        </div>
                                        <div class="flex items-center gap-2">
                                            <p-iconfield>
                                                <p-inputicon styleClass="pi pi-search" />
                                                <input 
                                                    pInputText 
                                                    type="text" 
                                                    [(ngModel)]="searchText"
                                                    (input)="onSearchChange()"
                                                    placeholder="Tìm kiếm..." 
                                                    [style]="{ 'width': '150px' }"
                                                />
                                            </p-iconfield>
                                            <p-button 
                                                icon="pi pi-refresh" 
                                                [text]="true"
                                                [rounded]="true"
                                                [title]="'Làm mới'"
                                                (click)="loadAllTimekeeping()"
                                                [loading]="loadingAll()"
                                            />
                                        </div>
                                    </div>
                                </ng-template>

                                <ng-template #header>
                                    <tr>
                                        <th style="width: 3rem"></th>
                                        <th style="min-width: 10rem">Mã NV</th>
                                        <th style="min-width: 15rem">Nhân viên</th>
                                        <th style="min-width: 12rem">Số bản ghi</th>
                                        <th style="min-width: 15rem">Trạng thái</th>
                                    </tr>
                                </ng-template>

                                <ng-template #body let-employee>
                                    <tr>
                                        <td>
                                            <p-button 
                                                type="button" 
                                                pRipple 
                                                [icon]="expandedRows[employee.key] ? 'pi pi-chevron-down' : 'pi pi-chevron-right'"
                                                [text]="true"
                                                [rounded]="true"
                                                (click)="toggleRow(employee.key)"
                                            />
                                        </td>
                                        <td>{{ employee.employeeId || '-' }}</td>
                                        <td>
                                            <div class="flex flex-col">
                                                <span class="font-medium">{{ employee.employeeFullName || '-' }}</span>
                                                <span class="text-sm text-surface-500" *ngIf="employee.employeeEmail">{{ employee.employeeEmail }}</span>
                                            </div>
                                        </td>
                                          <td class="text-center">
                                            <p-tag [value]="employee.records.length.toString()" severity="info" />
                                        </td>
                                        <td>
                                            <div class="flex flex-wrap gap-1">
                                                <p-tag 
                                                    *ngFor="let statusInfo of getStatusSummary(employee.records)"
                                                    [value]="statusInfo.label" 
                                                    [severity]="statusInfo.severity"
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                </ng-template>

                                <ng-template #expandedrow let-employee>
                                    <tr>
                                        <td colspan="5">
                                            <div class="p-4 bg-surface-50 dark:bg-surface-900">
                                                <h5 class="mb-4 font-semibold text-lg">{{ employee.employeeFullName }}</h5>
                                                <p-table 
                                                    [value]="employee.records" 
                                                    [tableStyle]="{ 'min-width': '60rem' }"
                                                    styleClass="p-datatable-sm"
                                                    [rowHover]="true"
                                                >
                                                    <ng-template #header>
                                                        <tr>
                                                            <th style="min-width: 8rem">Ngày</th>
                                                            <th style="min-width: 8rem">Giờ vào</th>
                                                            <th style="min-width: 8rem">Giờ ra</th>
                                                            <th style="min-width: 7rem">Giờ làm</th>
                                                            <th style="min-width: 7rem">Tăng ca</th>
                                                            <th style="min-width: 12rem">Lý do</th>
                                                            <th style="min-width: 8rem">Trạng thái</th>
                                                            <th style="min-width: 10rem">Thao tác</th>
                                                        </tr>
                                                    </ng-template>
                                                    <ng-template #body let-record>
                                                        <tr [ngClass]="{'bg-yellow-50 dark:bg-yellow-900/20': record.isHoliday}">
                                                            <td>
                                                                <div class="flex flex-col gap-1">
                                                                    <span class="font-medium">{{ formatDate(record.workDate) }}</span>
                                                                    <div *ngIf="record.isHoliday && record.holidayName" class="flex items-center gap-1">
                                                                        <i class="pi pi-calendar text-yellow-600 text-xs"></i>
                                                                        <span class="text-xs text-yellow-700 dark:text-yellow-300">{{ record.holidayName }}</span>
                                                                    </div>
                                                                    <div *ngIf="!record.isHoliday && isWeekend(record.workDate)" class="flex items-center gap-1">
                                                                        <i class="pi pi-calendar-times text-blue-600 text-xs"></i>
                                                                        <span class="text-xs text-blue-700 dark:text-blue-300">{{ getDayOfWeek(record.workDate) }}</span>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <span *ngIf="record.checkIn" class="font-medium">{{ formatTime(record.checkIn) }}</span>
                                                                <span *ngIf="!record.checkIn" class="text-surface-400">-</span>
                                                            </td>
                                                            <td>
                                                                <span *ngIf="record.checkOut" class="font-medium">{{ formatTime(record.checkOut) }}</span>
                                                                <span *ngIf="!record.checkOut" class="text-surface-400">-</span>
                                                            </td>
                                                            <td>
                                                                <div *ngIf="record.workHours || ((record.isHoliday || isWeekend(record.workDate)) && record.overtimeHours)">
                                                                    <span *ngIf="record.isHoliday || isWeekend(record.workDate)" class="text-primary font-semibold">
                                                                        {{ (record.overtimeHours && record.overtimeHours > 0) ? record.overtimeHours : (record.workHours || 0) }}h
                                                                    </span>
                                                                    <span *ngIf="!record.isHoliday && !isWeekend(record.workDate)">
                                                                        {{ record.workHours }}h
                                                                    </span>
                                                                </div>
                                                                <span *ngIf="!record.workHours && (!record.isHoliday && !isWeekend(record.workDate) || !record.overtimeHours)" class="text-surface-400">-</span>
                                                            </td>
                                                            <td>
                                                                <span *ngIf="!record.isHoliday && !isWeekend(record.workDate) && record.overtimeHours && record.overtimeHours > 0" class="text-primary font-medium">
                                                                    {{ record.overtimeHours }}h
                                                                </span>
                                                                <span *ngIf="(record.isHoliday || isWeekend(record.workDate)) && (record.overtimeHours || record.workHours)" class="text-primary font-medium">
                                                                    {{ (record.overtimeHours && record.overtimeHours > 0) ? record.overtimeHours : (record.workHours || 0) }}h
                                                                </span>
                                                                <span *ngIf="(!record.overtimeHours || record.overtimeHours === 0) && (!record.isHoliday && !isWeekend(record.workDate) || (!record.isHoliday && !isWeekend(record.workDate) && !record.workHours))" class="text-surface-400">-</span>
                                                            </td>
                                                            <td>
                                                                <span class="text-sm text-surface-700">{{ record.reason || '-' }}</span>
                                                            </td>
                                                            <td>
                                                                <p-tag 
                                                                    [value]="getStatusLabel(record.status, record.checkIn, record.checkOut, record.expectedCheckInTime, record.expectedCheckOutTime, record.isHoliday, record.workDate)" 
                                                                    [severity]="getStatusSeverity(record.status, record.checkIn, record.checkOut, record.expectedCheckInTime, record.expectedCheckOutTime, record.isHoliday, record.workDate)" 
                                                                    styleClass="text-xs"
                                                                />
                                                            </td>
                                                            <td>
                                                                <div class="flex gap-1 flex-wrap">
                                                                    <p-button 
                                                                        *ngIf="record.status === 'Pending'"
                                                                        icon="pi pi-check" 
                                                                        severity="success"
                                                                        [rounded]="true"
                                                                        [outlined]="true"
                                                                        [title]="'Duyệt'"
                                                                        (click)="confirmApprove(record)"
                                                                        [disabled]="processing()"
                                                                        size="small"
                                                                    />
                                                                    <p-button 
                                                                        *ngIf="record.status === 'Pending'"
                                                                        icon="pi pi-times" 
                                                                        severity="danger" 
                                                                        [rounded]="true"
                                                                        [outlined]="true"
                                                                        [title]="'Từ chối'"
                                                                        (click)="openRejectDialog(record)"
                                                                        [disabled]="processing()"
                                                                        size="small"
                                                                    />
                                                                    <p-button 
                                                                        icon="pi pi-pencil" 
                                                                        severity="info"
                                                                        [rounded]="true"
                                                                        [outlined]="true"
                                                                        [title]="'Sửa'"
                                                                        (click)="openEditDialog(record)"
                                                                        [disabled]="processing()"
                                                                        size="small"
                                                                    />
                                                                    <p-button 
                                                                        *ngIf="record.status !== 'Error'"
                                                                        icon="pi pi-exclamation-triangle" 
                                                                        severity="warn"
                                                                        [rounded]="true"
                                                                        [outlined]="true"
                                                                        [title]="'Đánh dấu lỗi'"
                                                                        (click)="confirmMarkError(record)"
                                                                        [disabled]="processing()"
                                                                        size="small"
                                                                    />
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    </ng-template>
                                                    <ng-template #emptymessage>
                                                        <tr>
                                                            <td colspan="8" class="text-center py-4">
                                                                <span class="text-surface-500">Không có bản ghi chấm công</span>
                                                            </td>
                                                        </tr>
                                                    </ng-template>
                                                </p-table>
                                            </div>
                                        </td>
                                    </tr>
                                </ng-template>

                                <ng-template #emptymessage>
                                    <tr>
                                        <td colspan="5" class="text-center py-8">
                                            <div class="flex flex-col items-center gap-4">
                                                <i class="pi pi-inbox text-6xl text-surface-400"></i>
                                                <span class="text-lg text-surface-500">Không có dữ liệu</span>
                                            </div>
                                        </td>
                                    </tr>
                                </ng-template>
                            </p-table>
                        </div>
                    </p-tabpanel>

                    <!-- Tab 2: Duyệt đơn -->
                    <p-tabpanel [value]="1">
                        <div class="card">
                            <p-table
                                #dtPending
                                [value]="pendingRecords()"
                                [loading]="loading()"
                                [tableStyle]="{ 'min-width': '50rem' }"
                                [paginator]="true"
                                [rows]="pageSize"
                                [first]="first()"
                                [totalRecords]="totalRecords()"
                                (onPage)="onPageChange($event)"
                                [globalFilterFields]="['employeeFullName', 'employeeEmail', 'reason', 'workDate']"
                                currentPageReportTemplate="Hiển thị {first} đến {last} trong tổng {totalRecords} bản ghi"
                                [showCurrentPageReport]="true"
                                [rowsPerPageOptions]="[10, 20, 30, 50]"
                                [(selection)]="selectedRecords"
                                dataKey="id"
                                [rowHover]="true"
                            >
                                <ng-template #caption>
                                    <div class="flex items-center justify-between gap-4">
                                        <div class="flex items-center gap-3">
                                            <p-button 
                                                label="Duyệt" 
                                                icon="pi pi-check" 
                                                severity="success"
                                                [rounded]="true"
                                                [disabled]="!selectedRecords || selectedRecords.length === 0 || processing()"
                                                (click)="confirmApproveMultiple()"
                                                [title]="'Duyệt ' + (selectedRecords.length || 0) + ' bản ghi đã chọn'"
                                            />
                                            <p-button 
                                                label="Từ chối" 
                                                icon="pi pi-times" 
                                                severity="danger"
                                                [rounded]="true"
                                                [disabled]="!selectedRecords || selectedRecords.length === 0 || processing()"
                                                (click)="openRejectMultipleDialog()"
                                                [title]="'Từ chối ' + (selectedRecords.length || 0) + ' bản ghi đã chọn'"
                                            />
                                        </div>
                                        <div class="flex items-center gap-3">
                                            <p-iconfield>
                                                <p-inputicon styleClass="pi pi-search" />
                                                <input 
                                                    pInputText 
                                                    type="text" 
                                                    [(ngModel)]="searchTextPending"
                                                    (input)="onSearchChangePending()"
                                                    placeholder="Tìm kiếm..." 
                                                />
                                            </p-iconfield>
                                            <p-button 
                                                icon="pi pi-refresh" 
                                                [text]="true"
                                                [rounded]="true"
                                                (click)="loadPendingTimekeeping()"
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
                                        <th style="min-width: 8rem">Mã NV</th>
                                        <th style="min-width: 12rem">Nhân viên</th>
                                        <th style="min-width: 10rem">Ngày</th>
                                        <th style="min-width: 8rem">Giờ vào</th>
                                        <th style="min-width: 8rem">Giờ ra</th>
                                        <th style="min-width: 7rem">Giờ làm</th>
                                        <th style="min-width: 7rem">Tăng ca</th>
                                        <th style="min-width: 12rem">Lý do</th>
                                        <th style="min-width: 10rem">Thao tác</th>
                                    </tr>
                                </ng-template>

                                <ng-template #body let-record>
                                    <tr [ngClass]="{'bg-yellow-50 dark:bg-yellow-900/20': record.isHoliday}">
                                        <td style="width: 3rem">
                                            <p-tableCheckbox [value]="record" />
                                        </td>
                                        <td>{{ record.employeeId || '-' }}</td>
                                        <td>
                                            <div class="flex flex-col">
                                                <span class="font-medium">{{ record.employeeFullName || '-' }}</span>
                                                <span class="text-sm text-surface-500" *ngIf="record.employeeEmail">{{ record.employeeEmail }}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div class="flex flex-col gap-1">
                                                <span class="font-medium">{{ formatDate(record.workDate) }}</span>
                                                <div *ngIf="record.isHoliday && record.holidayName" class="flex items-center gap-1">
                                                    <i class="pi pi-calendar text-yellow-600 text-xs"></i>
                                                    <span class="text-xs text-yellow-700 dark:text-yellow-300">{{ record.holidayName }}</span>
                                                </div>
                                                <div *ngIf="!record.isHoliday && isWeekend(record.workDate)" class="flex items-center gap-1">
                                                    <i class="pi pi-calendar-times text-blue-600 text-xs"></i>
                                                    <span class="text-xs text-blue-700 dark:text-blue-300">{{ getDayOfWeek(record.workDate) }}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span *ngIf="record.checkIn" class="font-medium">{{ formatTime(record.checkIn) }}</span>
                                            <span *ngIf="!record.checkIn" class="text-surface-400">-</span>
                                        </td>
                                        <td>
                                            <span *ngIf="record.checkOut" class="font-medium">{{ formatTime(record.checkOut) }}</span>
                                            <span *ngIf="!record.checkOut" class="text-surface-400">-</span>
                                        </td>
                                        <td>
                                            <div *ngIf="record.workHours || ((record.isHoliday || isWeekend(record.workDate)) && record.overtimeHours)">
                                                <span *ngIf="record.isHoliday || isWeekend(record.workDate)" class="text-primary font-semibold">
                                                    {{ (record.overtimeHours && record.overtimeHours > 0) ? record.overtimeHours : (record.workHours || 0) }}h
                                                </span>
                                                <span *ngIf="!record.isHoliday && !isWeekend(record.workDate)">
                                                    {{ record.workHours }}h
                                                </span>
                                            </div>
                                            <span *ngIf="!record.workHours && (!record.isHoliday && !isWeekend(record.workDate) || !record.overtimeHours)" class="text-surface-400">-</span>
                                        </td>
                                        <td>
                                            <span *ngIf="!record.isHoliday && !isWeekend(record.workDate) && record.overtimeHours && record.overtimeHours > 0" class="text-primary font-medium">
                                                {{ record.overtimeHours }}h
                                            </span>
                                            <span *ngIf="(record.isHoliday || isWeekend(record.workDate)) && (record.overtimeHours || record.workHours)" class="text-primary font-medium">
                                                {{ (record.overtimeHours && record.overtimeHours > 0) ? record.overtimeHours : (record.workHours || 0) }}h
                                            </span>
                                            <span *ngIf="(!record.overtimeHours || record.overtimeHours === 0) && (!record.isHoliday && !isWeekend(record.workDate) || (!record.isHoliday && !isWeekend(record.workDate) && !record.workHours))" class="text-surface-400">-</span>
                                        </td>
                                        <td>
                                            <span class="text-sm text-surface-700">{{ record.reason || '-' }}</span>
                                        </td>
                                        <td>
                                            <div class="flex gap-1 flex-wrap">
                                                <p-button 
                                                    icon="pi pi-check" 
                                                    severity="success"
                                                    [rounded]="true"
                                                    [outlined]="true"
                                                    [title]="'Duyệt'"
                                                    (click)="confirmApprove(record)"
                                                    [disabled]="processing()"
                                                    size="small"
                                                />
                                                <p-button 
                                                    icon="pi pi-times" 
                                                    severity="danger" 
                                                    [rounded]="true"
                                                    [outlined]="true"
                                                    [title]="'Từ chối'"
                                                    (click)="openRejectDialog(record)"
                                                    [disabled]="processing()"
                                                    size="small"
                                                />
                                                <p-button 
                                                    icon="pi pi-pencil" 
                                                    severity="info"
                                                    [rounded]="true"
                                                    [outlined]="true"
                                                    [title]="'Sửa'"
                                                    (click)="openEditDialog(record)"
                                                    [disabled]="processing()"
                                                    size="small"
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                </ng-template>

                                <ng-template #emptymessage>
                                    <tr>
                                        <td colspan="10" class="text-center py-8">
                                            <div class="flex flex-col items-center gap-4">
                                                <i class="pi pi-inbox text-6xl text-surface-400"></i>
                                                <span class="text-lg text-surface-500">Không có bản ghi chấm công chờ duyệt</span>
                                            </div>
                                        </td>
                                    </tr>
                                </ng-template>
                            </p-table>
                        </div>
                    </p-tabpanel>
                </p-tabpanels>
            </p-tabs>
        </div>

        <!-- Reject Dialog (Single) -->
        <p-dialog 
            [(visible)]="rejectDialog" 
            [style]="{ width: '600px' }" 
            [header]="'Từ chối chấm công'" 
            [modal]="true"
            [closable]="true"
        >
            <ng-template #content>
                <div *ngIf="selectedRecord" class="flex flex-col gap-4">
                    <div class="p-4 bg-surface-100 dark:bg-surface-800 rounded">
                        <p class="font-semibold mb-2">Thông tin chấm công:</p>
                        <div class="text-sm space-y-1">
                            <p><strong>Nhân viên:</strong> {{ selectedRecord.employeeFullName }}</p>
                            <p><strong>Ngày:</strong> {{ formatDate(selectedRecord.workDate) }}</p>
                            <p><strong>Giờ vào:</strong> {{ formatTime(selectedRecord.checkIn) }}</p>
                            <p><strong>Giờ ra:</strong> {{ formatTime(selectedRecord.checkOut) }}</p>
                        </div>
                    </div>

                    <div class="flex flex-col gap-2">
                        <label for="rejectReason" class="block font-bold mb-2">
                            Lý do từ chối <span class="text-red-500">*</span>
                        </label>
                        <textarea
                            id="rejectReason"
                            pTextarea
                            [(ngModel)]="rejectReason"
                            rows="5"
                            placeholder="Nhập lý do từ chối..."
                            required
                        ></textarea>
                        <small class="text-red-500" *ngIf="submitted && !rejectReason">
                            Lý do từ chối là bắt buộc.
                        </small>
                    </div>

                    <div class="flex flex-col gap-2">
                        <label class="block font-bold mb-2">Sửa thời gian (tùy chọn):</label>
                        <div class="grid grid-cols-2 gap-3">
                            <div>
                                <label class="block text-sm mb-1">Giờ vào:</label>
                                <p-datepicker 
                                    [(ngModel)]="correctedTimeIn" 
                                    [showTime]="true"
                                    [showSeconds]="true"
                                    dateFormat="dd/mm/yy HH:mm:ss"
                                    [appendTo]="'body'"
                                    [style]="{ width: '100%' }"
                                />
                            </div>
                            <div>
                                <label class="block text-sm mb-1">Giờ ra:</label>
                                <p-datepicker 
                                    [(ngModel)]="correctedTimeOut" 
                                    [showTime]="true"
                                    [showSeconds]="true"
                                    dateFormat="dd/mm/yy HH:mm:ss"
                                    [appendTo]="'body'"
                                    [style]="{ width: '100%' }"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </ng-template>

            <ng-template #footer>
                <p-button 
                    label="Hủy" 
                    icon="pi pi-times" 
                    severity="secondary"
                    [text]="true"
                    [rounded]="true"
                    (click)="closeRejectDialog()"
                />
                <p-button 
                    label="Từ chối" 
                    icon="pi pi-check" 
                    severity="danger"
                    [rounded]="true"
                    (click)="confirmReject()"
                    [disabled]="processing() || !rejectReason"
                    [loading]="processing()"
                />
            </ng-template>
        </p-dialog>

        <!-- Reject Dialog (Multiple) -->
        <p-dialog 
            [(visible)]="rejectMultipleDialog" 
            [style]="{ width: '500px' }" 
            [header]="'Từ chối nhiều bản ghi'" 
            [modal]="true"
            [closable]="true"
        >
            <ng-template #content>
                <div class="flex flex-col gap-4">
                    <p>Bạn có chắc chắn muốn từ chối <strong>{{ selectedRecords.length }}</strong> bản ghi chấm công đã chọn không?</p>
                    <div class="flex flex-col gap-2">
                        <label for="rejectReasonMultiple" class="block font-bold mb-2">
                            Lý do từ chối <span class="text-red-500">*</span>
                        </label>
                        <textarea
                            id="rejectReasonMultiple"
                            pTextarea
                            [(ngModel)]="rejectReasonMultiple"
                            rows="5"
                            placeholder="Nhập lý do từ chối..."
                            required
                        ></textarea>
                        <small class="text-red-500" *ngIf="submittedMultiple && !rejectReasonMultiple">
                            Lý do từ chối là bắt buộc.
                        </small>
                    </div>
                </div>
            </ng-template>

            <ng-template #footer>
                <p-button 
                    label="Hủy" 
                    icon="pi pi-times" 
                    severity="secondary"
                    [text]="true"
                    [rounded]="true"
                    (click)="closeRejectMultipleDialog()"
                />
                <p-button 
                    label="Từ chối" 
                    icon="pi pi-check" 
                    severity="danger"
                    [rounded]="true"
                    (click)="confirmRejectMultiple()"
                    [disabled]="processing() || !rejectReasonMultiple"
                    [loading]="processing()"
                />
            </ng-template>
        </p-dialog>

        <!-- Edit Dialog -->
        <p-dialog 
            [(visible)]="editDialog" 
            [style]="{ width: '600px' }" 
            [header]="'Sửa chấm công'" 
            [modal]="true"
            [closable]="true"
        >
            <ng-template #content>
                <div *ngIf="selectedRecord" class="flex flex-col gap-4">
                    <div class="p-4 bg-surface-100 dark:bg-surface-800 rounded">
                        <p class="font-semibold mb-2">Thông tin chấm công:</p>
                        <div class="text-sm space-y-1">
                            <p><strong>Nhân viên:</strong> {{ selectedRecord.employeeFullName }}</p>
                            <p><strong>Ngày:</strong> {{ formatDate(selectedRecord.workDate) }}</p>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block font-bold mb-2">Giờ vào:</label>
                            <p-datepicker 
                                [(ngModel)]="editCheckIn" 
                                [showTime]="true"
                                [showSeconds]="true"
                                dateFormat="dd/mm/yy HH:mm:ss"
                                [appendTo]="'body'"
                                [style]="{ width: '100%' }"
                            />
                        </div>
                        <div>
                            <label class="block font-bold mb-2">Giờ ra:</label>
                            <p-datepicker 
                                [(ngModel)]="editCheckOut" 
                                [showTime]="true"
                                [showSeconds]="true"
                                dateFormat="dd/mm/yy HH:mm:ss"
                                [appendTo]="'body'"
                                [style]="{ width: '100%' }"
                            />
                        </div>
                    </div>

                    <div class="flex flex-col gap-2">
                        <label for="editReason" class="block font-bold mb-2">Lý do:</label>
                        <textarea
                            id="editReason"
                            pTextarea
                            [(ngModel)]="editReason"
                            rows="3"
                            placeholder="Nhập lý do..."
                        ></textarea>
                    </div>

                    <div class="flex flex-col gap-2">
                        <label for="editAdminNote" class="block font-bold mb-2">Ghi chú Admin:</label>
                        <textarea
                            id="editAdminNote"
                            pTextarea
                            [(ngModel)]="editAdminNote"
                            rows="3"
                            placeholder="Nhập ghi chú..."
                        ></textarea>
                    </div>
                </div>
            </ng-template>

            <ng-template #footer>
                <p-button 
                    label="Hủy" 
                    icon="pi pi-times" 
                    severity="secondary"
                    [text]="true"
                    [rounded]="true"
                    (click)="closeEditDialog()"
                />
                <p-button 
                    label="Lưu" 
                    icon="pi pi-check" 
                    severity="success"
                    [rounded]="true"
                    (click)="confirmUpdate()"
                    [disabled]="processing()"
                    [loading]="processing()"
                />
            </ng-template>
        </p-dialog>

        <!-- Mark Error Dialog -->
        <p-dialog 
            [(visible)]="markErrorDialog" 
            [style]="{ width: '500px' }" 
            [header]="'Đánh dấu lỗi'" 
            [modal]="true"
            [closable]="true"
        >
            <ng-template #content>
                <div *ngIf="selectedRecord" class="flex flex-col gap-4">
                    <p>Bạn có chắc chắn muốn đánh dấu bản ghi chấm công của <strong>{{ selectedRecord.employeeFullName }}</strong> là lỗi không?</p>
                    <div class="flex flex-col gap-2">
                        <label for="errorReason" class="block font-bold mb-2">Lý do:</label>
                        <textarea
                            id="errorReason"
                            pTextarea
                            [(ngModel)]="errorReason"
                            rows="3"
                            placeholder="Nhập lý do (tùy chọn)..."
                        ></textarea>
                    </div>
                </div>
            </ng-template>

            <ng-template #footer>
                <p-button 
                    label="Hủy" 
                    icon="pi pi-times" 
                    severity="secondary"
                    [text]="true"
                    [rounded]="true"
                    (click)="closeMarkErrorDialog()"
                />
                <p-button 
                    label="Đánh dấu lỗi" 
                    icon="pi pi-exclamation-triangle" 
                    severity="warn"
                    [rounded]="true"
                    (click)="confirmMarkErrorAction()"
                    [disabled]="processing()"
                    [loading]="processing()"
                />
            </ng-template>
        </p-dialog>
    `,
    styles: [`
        :host ::ng-deep .p-toolbar-no-border {
            border: none;
        }
    `]
})
export class AdminTimekeepingComponent implements OnInit {
    private adminTimekeepingApiService = inject(AdminTimekeepingApiService);
    private employeeApiService = inject(EmployeeApiService);
    private messageService = inject(MessageService);
    private confirmationService = inject(ConfirmationService);
    private datePipe = inject(DatePipe);

    activeTabIndex = 0;

    // Tab 1: All Timekeeping
    employeeGroups = signal<EmployeeTimekeepingGroup[]>([]);
    loadingAll = signal<boolean>(false);
    totalRecordsAll = signal<number>(0);
    firstAll = signal<number>(0);
    pageSizeAll = 10;
    currentPageAll = 0;
    expandedRows: ExpandedRows = {};
    filterStatus: string | null = null;
    filterMonthYear: Date = new Date();
    filterEmployeeId: number | null = null;
    searchText: string = '';
    allRecordsCache: TimekeepingRecord[] = [];
    
    // Employees for filter
    employees = signal<Employee[]>([]);
    loadingEmployees = signal<boolean>(false);
    employeeOptions: { label: string; value: number | null }[] = [];

    // Tab 2: Pending Timekeeping
    pendingRecords = signal<TimekeepingRecord[]>([]);
    loading = signal<boolean>(false);
    processing = signal<boolean>(false);
    totalRecords = signal<number>(0);
    first = signal<number>(0);
    pageSize = 10;
    currentPage = 0;
    searchTextPending: string = '';
    originalPendingRecords: TimekeepingRecord[] = [];
    selectedRecords: TimekeepingRecord[] = [];
    
    // Dialogs
    rejectDialog = false;
    rejectMultipleDialog = false;
    editDialog = false;
    markErrorDialog = false;
    selectedRecord: TimekeepingRecord | null = null;
    rejectReason: string = '';
    rejectReasonMultiple: string = '';
    submitted = false;
    submittedMultiple = false;
    correctedTimeIn: Date | null = null;
    correctedTimeOut: Date | null = null;
    editCheckIn: Date | null = null;
    editCheckOut: Date | null = null;
    editReason: string = '';
    editAdminNote: string = '';
    errorReason: string = '';

    // Status options
    statusOptions = [
        { label: 'Tất cả', value: null },
        { label: 'Chờ duyệt', value: 'Pending' },
        { label: 'Đã xác nhận', value: 'Confirmed' },
        { label: 'Lỗi', value: 'Error' }
    ];

    async ngOnInit() {
        await this.loadEmployees();
        await Promise.all([
            this.loadAllTimekeeping(),
            this.loadPendingTimekeeping()
        ]);
    }

    async loadEmployees() {
        this.loadingEmployees.set(true);
        try {
            const response = await this.employeeApiService.getMyDepartmentEmployeesAsync(0, 1000);
            const employeesList = response.content || [];
            this.employees.set(employeesList);
            
            this.employeeOptions = [
                { label: 'Tất cả', value: null },
                ...employeesList
                    .filter(emp => emp.employeeId != null)
                    .map(emp => {
                        const empId = typeof emp.employeeId === 'string' 
                            ? parseInt(emp.employeeId) 
                            : (emp.employeeId as number);
                        return {
                            label: `${emp.fullName}${emp.employeeId ? ` (${emp.employeeId})` : ''}`,
                            value: empId
                        };
                    })
            ];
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

    // ========== Tab 1: All Timekeeping ==========

    async loadAllTimekeeping() {
        this.loadingAll.set(true);
        try {
            if (!this.filterMonthYear) {
                this.filterMonthYear = new Date();
            }
            
            const month = this.filterMonthYear.getMonth() + 1;
            const year = this.filterMonthYear.getFullYear();
            const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
            const lastDay = new Date(year, month, 0).getDate();
            const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
            
            const employeeId = this.filterEmployeeId || undefined;
            const status = this.filterStatus || undefined;

            const response = await this.adminTimekeepingApiService.getAllTimekeepingAsync(
                this.currentPageAll,
                this.pageSizeAll,
                {
                    status,
                    employeeId,
                    startDate,
                    endDate
                }
            );

            this.allRecordsCache = response.content || [];
            this.totalRecordsAll.set(response.totalElements || 0);
            this.groupRecordsByEmployee(this.allRecordsCache);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải danh sách chấm công',
                life: 5000
            });
        } finally {
            this.loadingAll.set(false);
        }
    }

    groupRecordsByEmployee(records: TimekeepingRecord[]) {
        const groupsMap = new Map<string, EmployeeTimekeepingGroup>();

        records.forEach(record => {
            const key = record.employeeId 
                ? `employee_${record.employeeId}` 
                : record.employeeEmail 
                    ? `email_${record.employeeEmail}` 
                    : `name_${record.employeeFullName || 'unknown'}`;

            if (!groupsMap.has(key)) {
                groupsMap.set(key, {
                    key: key,
                    employeeId: record.employeeId || 'N/A',
                    employeeFullName: record.employeeFullName || 'N/A',
                    employeeEmail: record.employeeEmail || '',
                    records: []
                });
            }

            groupsMap.get(key)!.records.push(record);
        });

        const groups = Array.from(groupsMap.values());
        this.employeeGroups.set(groups);
    }

    toggleRow(key: string) {
        this.expandedRows[key] = !this.expandedRows[key];
    }

    onFilterChange() {
        this.currentPageAll = 0;
        this.firstAll.set(0);
        this.loadAllTimekeeping();
    }

    onPageChangeAll(event: any) {
        this.currentPageAll = event.page;
        this.firstAll.set(event.first);
        this.pageSizeAll = event.rows;
        this.loadAllTimekeeping();
    }

    onSearchChange() {
        if (!this.searchText.trim()) {
            this.groupRecordsByEmployee(this.allRecordsCache);
            return;
        }

        const search = this.searchText.toLowerCase().trim();
        const filtered = this.allRecordsCache.filter(record => {
            const employeeFullName = (record.employeeFullName || '').toLowerCase();
            const employeeEmail = (record.employeeEmail || '').toLowerCase();
            const reason = (record.reason || '').toLowerCase();
            const employeeId = String(record.employeeId || '').toLowerCase();
            const workDate = this.formatDate(record.workDate).toLowerCase();

            return employeeFullName.includes(search) ||
                   employeeEmail.includes(search) ||
                   reason.includes(search) ||
                   employeeId.includes(search) ||
                   workDate.includes(search);
        });

        this.groupRecordsByEmployee(filtered);
    }

    getStatusSummary(records: TimekeepingRecord[]): { label: string; severity: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | null | undefined }[] {
        const statusCounts = new Map<string, number>();
        records.forEach(record => {
            const status = record.status || 'Unknown';
            statusCounts.set(status, (statusCounts.get(status) || 0) + 1);
        });

        return Array.from(statusCounts.entries()).map(([status, count]) => ({
            label: `${this.getStatusLabel(status)} (${count})`,
            severity: this.getStatusSeverity(status)
        }));
    }

    // ========== Tab 2: Pending Timekeeping ==========

    async loadPendingTimekeeping() {
        this.loading.set(true);
        try {
            const response: PaginatedResponse<TimekeepingRecord> = await this.adminTimekeepingApiService.getPendingTimekeepingAsync(
                this.currentPage,
                this.pageSize
            );
            
            this.pendingRecords.set(response.content || []);
            this.originalPendingRecords = response.content || [];
            this.totalRecords.set(response.totalElements || 0);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải danh sách chấm công chờ duyệt',
                life: 5000
            });
        } finally {
            this.loading.set(false);
        }
    }

    onPageChange(event: any) {
        this.currentPage = event.page;
        this.first.set(event.first);
        this.pageSize = event.rows;
        this.selectedRecords = [];
        this.loadPendingTimekeeping();
    }

    onSearchChangePending() {
        const search = this.searchTextPending.toLowerCase().trim();
        if (!search) {
            this.pendingRecords.set(this.originalPendingRecords);
            return;
        }

        const filtered = this.originalPendingRecords.filter(record => {
            const employeeFullName = (record.employeeFullName || '').toLowerCase();
            const employeeEmail = (record.employeeEmail || '').toLowerCase();
            const reason = (record.reason || '').toLowerCase();
            const workDate = this.formatDate(record.workDate).toLowerCase();
            const employeeId = String(record.employeeId || '').toLowerCase();

            return employeeFullName.includes(search) ||
                   employeeEmail.includes(search) ||
                   reason.includes(search) ||
                   workDate.includes(search) ||
                   employeeId.includes(search);
        });

        this.pendingRecords.set(filtered);
    }

    // ========== Approve ==========

    confirmApprove(record: TimekeepingRecord) {
        this.confirmationService.confirm({
            message: `Bạn có chắc chắn muốn duyệt chấm công của ${record.employeeFullName || 'nhân viên này'} không?`,
            header: 'Xác nhận duyệt',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-success',
            accept: () => {
                this.approveTimekeeping(record.id!);
            }
        });
    }

    async approveTimekeeping(recordId: string | number) {
        this.processing.set(true);
        try {
            await this.adminTimekeepingApiService.approveTimekeepingAsync(recordId);
            
            this.messageService.add({
                severity: 'success',
                summary: 'Thành công',
                detail: 'Duyệt chấm công thành công!',
                life: 3000
            });

            await Promise.all([
                this.loadPendingTimekeeping(),
                this.loadAllTimekeeping()
            ]);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể duyệt chấm công',
                life: 5000
            });
        } finally {
            this.processing.set(false);
        }
    }

    confirmApproveMultiple() {
        if (!this.selectedRecords || this.selectedRecords.length === 0) {
            return;
        }

        const count = this.selectedRecords.length;
        this.confirmationService.confirm({
            message: `Bạn có chắc chắn muốn duyệt ${count} bản ghi chấm công đã chọn không?`,
            header: 'Xác nhận duyệt nhiều bản ghi',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-success',
            accept: () => {
                this.approveMultipleTimekeeping();
            }
        });
    }

    async approveMultipleTimekeeping() {
        if (!this.selectedRecords || this.selectedRecords.length === 0) {
            return;
        }

        this.processing.set(true);
        const request: BatchApproveRequest = {
            recordIds: this.selectedRecords.map(r => r.id!).filter(id => id != null)
        };
        let successCount = 0;
        let errorCount = 0;
        const errors: string[] = [];

        try {
            const results = await this.adminTimekeepingApiService.batchApproveTimekeepingAsync(request);
            successCount = results.length;
            
            // Show summary message
            if (successCount > 0) {
                this.messageService.add({
                    severity: 'success',
                    summary: 'Thành công',
                    detail: `Đã duyệt thành công ${successCount} bản ghi chấm công!`,
                    life: 5000
                });
            }

            // Clear selection and reload data
            this.selectedRecords = [];
            await Promise.all([
                this.loadPendingTimekeeping(),
                this.loadAllTimekeeping()
            ]);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể xử lý yêu cầu',
                life: 5000
            });
        } finally {
            this.processing.set(false);
        }
    }

    // ========== Reject ==========

    openRejectDialog(record: TimekeepingRecord) {
        this.selectedRecord = record;
        this.rejectReason = '';
        this.correctedTimeIn = null;
        this.correctedTimeOut = null;
        this.submitted = false;
        this.rejectDialog = true;
    }

    closeRejectDialog() {
        this.rejectDialog = false;
        this.selectedRecord = null;
        this.rejectReason = '';
        this.correctedTimeIn = null;
        this.correctedTimeOut = null;
        this.submitted = false;
    }

    async confirmReject() {
        if (!this.selectedRecord) return;

        this.submitted = true;
        if (!this.rejectReason.trim()) {
            return;
        }

        this.processing.set(true);
        try {
            const request: RejectTimekeepingRequest = {
                reason: this.rejectReason.trim(),
                correctedTimeIn: this.correctedTimeIn ? this.formatDateTimeForApi(this.correctedTimeIn) : undefined,
                correctedTimeOut: this.correctedTimeOut ? this.formatDateTimeForApi(this.correctedTimeOut) : undefined
            };

            await this.adminTimekeepingApiService.rejectTimekeepingAsync(this.selectedRecord.id!, request);
            
            this.messageService.add({
                severity: 'success',
                summary: 'Thành công',
                detail: 'Từ chối chấm công thành công!',
                life: 3000
            });

            this.closeRejectDialog();
            await Promise.all([
                this.loadPendingTimekeeping(),
                this.loadAllTimekeeping()
            ]);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể từ chối chấm công',
                life: 5000
            });
        } finally {
            this.processing.set(false);
        }
    }

    openRejectMultipleDialog() {
        if (!this.selectedRecords || this.selectedRecords.length === 0) {
            return;
        }
        this.rejectReasonMultiple = '';
        this.submittedMultiple = false;
        this.rejectMultipleDialog = true;
    }

    closeRejectMultipleDialog() {
        this.rejectMultipleDialog = false;
        this.rejectReasonMultiple = '';
        this.submittedMultiple = false;
    }

    async confirmRejectMultiple() {
        if (!this.selectedRecords || this.selectedRecords.length === 0) {
            return;
        }

        this.submittedMultiple = true;
        if (!this.rejectReasonMultiple.trim()) {
            return;
        }

        await this.rejectMultipleTimekeeping();
    }

    async rejectMultipleTimekeeping() {
        if (!this.selectedRecords || this.selectedRecords.length === 0) {
            return;
        }

        this.processing.set(true);
        const request: BatchRejectRequest = {
            recordIds: this.selectedRecords.map(r => r.id!).filter(id => id != null),
            reason: this.rejectReasonMultiple.trim()
        };
        let successCount = 0;
        let errorCount = 0;
        const errors: string[] = [];

        try {
            const results = await this.adminTimekeepingApiService.batchRejectTimekeepingAsync(request);
            successCount = results.length;
            
            if (successCount > 0) {
                this.messageService.add({
                    severity: 'success',
                    summary: 'Thành công',
                    detail: `Đã từ chối thành công ${successCount} bản ghi chấm công!`,
                    life: 5000
                });
            }

            this.selectedRecords = [];
            this.closeRejectMultipleDialog();
            await Promise.all([
                this.loadPendingTimekeeping(),
                this.loadAllTimekeeping()
            ]);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể xử lý yêu cầu',
                life: 5000
            });
        } finally {
            this.processing.set(false);
        }
    }

    // ========== Edit ==========

    openEditDialog(record: TimekeepingRecord) {
        this.selectedRecord = record;
        this.editCheckIn = record.checkIn ? new Date(record.checkIn) : null;
        this.editCheckOut = record.checkOut ? new Date(record.checkOut) : null;
        this.editReason = record.reason || '';
        this.editAdminNote = record.adminNote || '';
        this.editDialog = true;
    }

    closeEditDialog() {
        this.editDialog = false;
        this.selectedRecord = null;
        this.editCheckIn = null;
        this.editCheckOut = null;
        this.editReason = '';
        this.editAdminNote = '';
    }

    async confirmUpdate() {
        if (!this.selectedRecord) return;

        this.processing.set(true);
        try {
            const request: UpdateTimekeepingRequest = {
                checkIn: this.editCheckIn ? this.formatDateTimeForApi(this.editCheckIn) : undefined,
                checkOut: this.editCheckOut ? this.formatDateTimeForApi(this.editCheckOut) : undefined,
                reason: this.editReason || undefined,
                adminNote: this.editAdminNote || undefined
            };

            await this.adminTimekeepingApiService.updateTimekeepingAsync(this.selectedRecord.id!, request);
            
            this.messageService.add({
                severity: 'success',
                summary: 'Thành công',
                detail: 'Cập nhật chấm công thành công!',
                life: 3000
            });

            this.closeEditDialog();
            await Promise.all([
                this.loadPendingTimekeeping(),
                this.loadAllTimekeeping()
            ]);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể cập nhật chấm công',
                life: 5000
            });
        } finally {
            this.processing.set(false);
        }
    }

    // ========== Mark Error ==========

    confirmMarkError(record: TimekeepingRecord) {
        this.selectedRecord = record;
        this.errorReason = '';
        this.markErrorDialog = true;
    }

    closeMarkErrorDialog() {
        this.markErrorDialog = false;
        this.selectedRecord = null;
        this.errorReason = '';
    }

    async confirmMarkErrorAction() {
        if (!this.selectedRecord) return;

        this.processing.set(true);
        try {
            const request: MarkErrorRequest = {
                reason: this.errorReason || undefined
            };

            await this.adminTimekeepingApiService.markErrorTimekeepingAsync(this.selectedRecord.id!, request);
            
            this.messageService.add({
                severity: 'success',
                summary: 'Thành công',
                detail: 'Đánh dấu lỗi thành công!',
                life: 3000
            });

            this.closeMarkErrorDialog();
            await Promise.all([
                this.loadPendingTimekeeping(),
                this.loadAllTimekeeping()
            ]);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể đánh dấu lỗi',
                life: 5000
            });
        } finally {
            this.processing.set(false);
        }
    }

    // ========== Helper Methods ==========

    formatDate(date: string | Date | null | undefined): string {
        if (!date) return '-';
        return this.datePipe.transform(date, 'dd/MM/yyyy') || '-';
    }

    formatTime(time: string | Date | null | undefined): string {
        if (!time) return '-';
        return this.datePipe.transform(time, 'HH:mm:ss') || '-';
    }

    formatDateTimeForApi(date: Date): string {
        return date.toISOString();
    }

    getDayOfWeek(date: string | Date): string {
        if (!date) return '';
        const d = date instanceof Date ? date : new Date(date);
        const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
        return days[d.getDay()];
    }

    /**
     * Kiểm tra xem ngày có phải là cuối tuần (Thứ 7 hoặc Chủ nhật) không
     */
    isWeekend(date: string | Date): boolean {
        if (!date) return false;
        const d = date instanceof Date ? date : new Date(date);
        const dayOfWeek = d.getDay();
        // 0 = Chủ nhật, 6 = Thứ 7
        return dayOfWeek === 0 || dayOfWeek === 6;
    }

    getStatusLabel(
        status?: string | null,
        checkIn?: string | Date | null,
        checkOut?: string | Date | null,
        expectedCheckInTime?: string | null,
        expectedCheckOutTime?: string | null,
        isHoliday?: boolean,
        workDate?: string | Date | null
    ): string {
        // Ưu tiên status từ API trước
        if (status) {
            switch (status.toUpperCase()) {
                case AdminTimekeepingStatus.PENDING.toUpperCase():
                    return 'Chờ duyệt';
                case AdminTimekeepingStatus.CONFIRMED.toUpperCase():
                    return 'Đã xác nhận';
                case AdminTimekeepingStatus.ERROR.toUpperCase():
                    return 'Lỗi';
                case 'COMPLETED':
                    return 'Hoàn thành';
                default:
                    return status;
            }
        }

        // Nếu là ngày lễ hoặc cuối tuần và đã có check-in/check-out
        if ((isHoliday || (workDate && this.isWeekend(workDate))) && checkIn && checkOut) {
            return 'Đã xác nhận';
        }

        // Fallback
        return 'Chưa xác định';
    }

    getStatusSeverity(
        status?: string | null,
        checkIn?: string | Date | null,
        checkOut?: string | Date | null,
        expectedCheckInTime?: string | null,
        expectedCheckOutTime?: string | null,
        isHoliday?: boolean,
        workDate?: string | Date | null
    ): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | null | undefined {
        // Ưu tiên status từ API trước
        if (status) {
            switch (status.toUpperCase()) {
                case AdminTimekeepingStatus.PENDING.toUpperCase():
                    return 'warn';
                case AdminTimekeepingStatus.CONFIRMED.toUpperCase():
                    return 'success';
                case AdminTimekeepingStatus.ERROR.toUpperCase():
                    return 'danger';
                case 'COMPLETED':
                    return 'success';
                default:
                    return null;
            }
        }

        // Nếu là ngày lễ hoặc cuối tuần và đã có check-in/check-out
        if ((isHoliday || (workDate && this.isWeekend(workDate))) && checkIn && checkOut) {
            return 'success';
        }

        return null;
    }
}

