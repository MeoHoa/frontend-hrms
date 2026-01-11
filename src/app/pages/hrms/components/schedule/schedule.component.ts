import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { DataViewModule } from 'primeng/dataview';
import { DatePickerModule } from 'primeng/datepicker';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { InputTextModule } from 'primeng/inputtext';
import { DividerModule } from 'primeng/divider';
import { ScheduleApiService } from '../../services/schedule-api.service';
import { ScheduleResponse, ScheduleStatus } from '../../../../core/models/schedule.model';
import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-schedule',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        CardModule,
        ToastModule,
        DataViewModule,
        DatePickerModule,
        TagModule,
        DialogModule,
        InputIconModule,
        IconFieldModule,
        InputTextModule,
        DividerModule
    ],
    providers: [MessageService, DatePipe],
    template: `
        <p-toast />

        <div class="card">
            <div class="mb-6 flex items-center justify-between">
                <h2 class="text-2xl font-bold m-0">Lịch làm việc của tôi</h2>
            </div>

            <!-- Schedule Grid -->
            <div class="card">
                <p-dataview [value]="filteredSchedules()" layout="grid" [loading]="loading()">
                    <ng-template #header>
                        <div class="flex flex-wrap items-center justify-between gap-4 mb-4">
                        <div class="flex items-center gap-3"></div>    
                        <div class="flex items-center gap-3">
                                <p-datepicker
                                    [(ngModel)]="selectedMonthYear"
                                    dateFormat="mm/yy"
                                    view="month"
                                    [showIcon]="true"
                                    [appendTo]="'body'"
                                    placeholder="Chọn tháng/năm"
                                    (onSelect)="onMonthYearChange()"
                                    [showClear]="false"
                                    styleClass="w-48"
                                />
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
                    </ng-template>

                    <ng-template #grid let-schedules>
                        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div *ngFor="let schedule of schedules" 
                                 class="p-4 border border-surface-200 dark:border-surface-700 rounded-lg cursor-pointer hover:shadow-md transition-shadow bg-surface-0 dark:bg-surface-900"
                                 (click)="viewDetail(schedule)">
                                <div class="flex flex-col gap-3">
                                    <div class="flex items-center justify-between">
                                        <div class="flex flex-col">
                                            <span class="text-3xl font-bold text-primary">{{ getDayOfMonth(schedule.workDate) }}</span>
                                            <span class="text-xs text-surface-500">{{ getMonthName(schedule.workDate) }} {{ getYear(schedule.workDate) }}</span>
                                            <span class="text-xs text-surface-500">{{ getDayOfWeek(schedule.workDate) }}</span>
                                        </div>
                                        <span class="text-sm text-surface-500">{{ calculateDuration(schedule.fromHour, schedule.toHour) }}</span>
                                    </div>
                                    <div class="flex flex-col gap-2">
                                        <div class="flex items-center justify-between gap-2">
                                            <h3 class="text-lg font-semibold m-0 line-clamp-1 flex-1">{{ schedule.title }}</h3>
                                            <p-tag 
                                                *ngIf="schedule.status"
                                                [value]="getStatusLabel(schedule.status)"
                                                [severity]="getStatusSeverity(schedule.status)"
                                                [rounded]="true"
                                                class="text-xs"
                                            />
                                        </div>
                                        <p class="text-sm text-surface-600 m-0 line-clamp-2">{{ schedule.description || 'Không có mô tả' }}</p>
                                    </div>
                                    <p-divider />
                                    <div class="flex flex-col gap-2 text-sm">
                                        <span class="flex items-center gap-2">
                                            <i class="pi pi-clock text-primary"></i>
                                            <span>{{ formatTime(schedule.fromHour) }} - {{ formatTime(schedule.toHour) }}</span>
                                        </span>
                                        <span class="flex items-center gap-2" *ngIf="schedule.departmentName">
                                            <i class="pi pi-building text-primary"></i>
                                            <span>{{ schedule.departmentName }}</span>
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div *ngIf="schedules.length === 0" class="col-span-full text-center py-12">
                                <div class="flex flex-col items-center gap-4">
                                    <i class="pi pi-calendar text-6xl text-surface-400"></i>
                                    <span class="text-lg text-surface-500">Không có lịch làm việc</span>
                                </div>
                            </div>
                        </div>
                    </ng-template>
                </p-dataview>
            </div>
        </div>

        <!-- Detail Dialog -->
        <p-dialog 
            [(visible)]="detailDialog" 
            [style]="{ width: '600px' }" 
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

                        <div class="flex items-center gap-3" *ngIf="selectedSchedule.departmentName">
                            <i class="pi pi-building text-primary text-xl"></i>
                            <div class="flex flex-col">
                                <span class="text-sm text-surface-500">Phòng ban</span>
                                <span class="font-medium">{{ selectedSchedule.departmentName }}</span>
                            </div>
                        </div>

                        <div class="flex items-center gap-3" *ngIf="selectedSchedule.userFullName">
                            <i class="pi pi-user text-primary text-xl"></i>
                            <div class="flex flex-col">
                                <span class="text-sm text-surface-500">Người phụ trách</span>
                                <span class="font-medium">{{ selectedSchedule.userFullName }}</span>
                                <span class="text-sm text-surface-500" *ngIf="selectedSchedule.userEmail">{{ selectedSchedule.userEmail }}</span>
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
export class ScheduleComponent implements OnInit {
    private scheduleApiService = inject(ScheduleApiService);
    private messageService = inject(MessageService);
    private datePipe = inject(DatePipe);

    schedules = signal<ScheduleResponse[]>([]);
    filteredSchedules = signal<ScheduleResponse[]>([]);
    loading = signal<boolean>(false);
    selectedMonthYear: Date = new Date(); // Mặc định tháng/năm hiện tại
    searchText: string = '';
    detailDialog = false;
    selectedSchedule: ScheduleResponse | null = null;

    async ngOnInit() {
        await this.loadSchedules();
    }

    async loadSchedules() {
        this.loading.set(true);
        try {
            const year = this.selectedMonthYear.getFullYear();
            const month = this.selectedMonthYear.getMonth() + 1;
            
            const data = await this.scheduleApiService.getMyScheduleAsync(month, year);
            this.schedules.set(data);
            this.applyFilter();
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải lịch làm việc',
                life: 5000
            });
        } finally {
            this.loading.set(false);
        }
    }

    onMonthYearChange() {
        this.loadSchedules();
    }

    onSearchChange() {
        this.applyFilter();
    }

    applyFilter() {
        const search = this.searchText.toLowerCase().trim();
        if (!search) {
            this.filteredSchedules.set(this.schedules());
            return;
        }

        const filtered = this.schedules().filter(schedule => {
            const title = (schedule.title || '').toLowerCase();
            const description = (schedule.description || '').toLowerCase();
            const workDate = this.formatDate(schedule.workDate).toLowerCase();
            const fromHour = this.formatTime(schedule.fromHour).toLowerCase();
            const toHour = this.formatTime(schedule.toHour).toLowerCase();
            const departmentName = (schedule.departmentName || '').toLowerCase();
            const dayOfWeek = this.getDayOfWeek(schedule.workDate).toLowerCase();

            return title.includes(search) ||
                   description.includes(search) ||
                   workDate.includes(search) ||
                   fromHour.includes(search) ||
                   toHour.includes(search) ||
                   departmentName.includes(search) ||
                   dayOfWeek.includes(search);
        });

        this.filteredSchedules.set(filtered);
    }

    viewDetail(schedule: ScheduleResponse) {
        this.selectedSchedule = schedule;
        this.detailDialog = true;
    }

    formatDate(date: string | Date | null | undefined): string {
        if (!date) return '-';
        return this.datePipe.transform(date, 'dd/MM/yyyy') || '-';
    }

    formatTime(time: string | null | undefined): string {
        if (!time) return '-';
        // Format time string (HH:mm:ss or HH:mm) to HH:mm
        const timeStr = time.toString();
        if (timeStr.length >= 5) {
            return timeStr.substring(0, 5); // Get HH:mm
        }
        return timeStr;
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

    getYear(date: string | Date | null | undefined): number {
        if (!date) return 0;
        const d = date instanceof Date ? date : new Date(date);
        return d.getFullYear();
    }

    formatDateTime(date: string | Date | null | undefined): string {
        if (!date) return '-';
        return this.datePipe.transform(date, 'dd/MM/yyyy HH:mm') || '-';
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

