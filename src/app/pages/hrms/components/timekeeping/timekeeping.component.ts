import { Component, inject, OnInit, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { DatePickerModule } from 'primeng/datepicker';
import { TagModule } from 'primeng/tag';
import { TabsModule } from 'primeng/tabs';
import { InputTextModule } from 'primeng/inputtext';
import { TimekeepingApiService } from '../../services/timekeeping-api.service';
import { TodayStatusResponse, ActionNeeded, TimekeepingRecord } from '../../../../core/models/timekeeping.model';
import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-timekeeping',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        CardModule,
        ToastModule,
        TableModule,
        DatePickerModule,
        TagModule,
        TabsModule,
        InputTextModule
    ],
    providers: [MessageService, DatePipe],
    template: `
        <p-toast />
        
        <div class="card">
            <h2 class="text-2xl font-bold mb-6">Chấm công</h2>

            <!-- Tabs -->
            <p-tabs [value]="activeTab()">
                <p-tablist>
                    <p-tab [value]="0" (click)="activeTab.set(0)">Chấm công hôm nay</p-tab>
                    <p-tab [value]="1" (click)="activeTab.set(1)">Chấm công tháng</p-tab>
                </p-tablist>
                <p-tabpanels>
                    <!-- Tab 1: Chấm công hôm nay -->
                    <p-tabpanel [value]="0">
                        <!-- Đồng hồ và Ngày tháng -->
                        <div class="flex flex-col items-center mb-8">
                            <div class="text-6xl font-bold mb-2" [class.text-primary]="true">
                                {{ currentTime() }}
                            </div>
                            <div class="text-xl text-surface-600 dark:text-surface-400">
                                {{ currentDate() }}
                            </div>
                        </div>

                        <!-- Thẻ trạng thái -->
                        <div class="card mb-6">
                            <div class="flex flex-col items-center gap-4 p-6">
                                <div class="text-center">
                                    <!-- Hiển thị thông tin ngày nghỉ lễ hoặc cuối tuần -->
                                    <div *ngIf="todayStatus().isHoliday && todayStatus().holidayName" class="mb-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                                        <div class="flex items-center justify-center gap-2">
                                            <i class="pi pi-calendar text-yellow-600 dark:text-yellow-400 text-xl"></i>
                                            <p class="text-lg font-semibold text-yellow-700 dark:text-yellow-300 m-0">
                                                {{ todayStatus().holidayName }}
                                            </p>
                                        </div>
                                        <p class="text-sm text-yellow-600 dark:text-yellow-400 mt-1 m-0">Ngày nghỉ lễ</p>
                                    </div>
                                    <div *ngIf="!todayStatus().isHoliday && isWeekend(todayStatus().workDate)" class="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                        <div class="flex items-center justify-center gap-2">
                                            <i class="pi pi-calendar-times text-blue-600 dark:text-blue-400 text-xl"></i>
                                            <p class="text-lg font-semibold text-blue-700 dark:text-blue-300 m-0">
                                                {{ getDayOfWeek(todayStatus().workDate) }}
                                            </p>
                                        </div>
                                        <p class="text-sm text-blue-600 dark:text-blue-400 mt-1 m-0">Ngày cuối tuần</p>
                                    </div>
                                    <p class="text-lg font-semibold mb-2" [ngClass]="getStatusCardClass()">
                                        {{ getStatusMessage() }}
                                    </p>
                                    <div *ngIf="todayStatus().checkIn" class="text-surface-600 dark:text-surface-400 mt-2">
                                        <p>Giờ vào: <strong>{{ formatTime(todayStatus().checkIn) }}</strong></p>
                                        <p *ngIf="!todayStatus().isHoliday && !isWeekend(todayStatus().workDate) && todayStatus().expectedCheckInTime" class="text-xs mt-1">
                                            (Dự kiến: {{ todayStatus().expectedCheckInTime }})
                                        </p>
                                    </div>
                                    <div *ngIf="todayStatus().checkOut" class="text-surface-600 dark:text-surface-400 mt-2">
                                        <p>Giờ ra: <strong>{{ formatTime(todayStatus().checkOut) }}</strong></p>
                                        <p *ngIf="!todayStatus().isHoliday && !isWeekend(todayStatus().workDate) && todayStatus().expectedCheckOutTime" class="text-xs mt-1">
                                            (Dự kiến: {{ todayStatus().expectedCheckOutTime }})
                                        </p>
                                        <p *ngIf="!todayStatus().isHoliday && !isWeekend(todayStatus().workDate) && todayStatus().requiredWorkHours" class="mt-2">
                                            Giờ làm bắt buộc: <strong>{{ todayStatus().requiredWorkHours }} giờ</strong>
                                        </p>
                                        <p *ngIf="todayStatus().workHours || (todayStatus().isHoliday || isWeekend(todayStatus().workDate)) && todayStatus().overtimeHours" class="mt-1">
                                            <span *ngIf="todayStatus().isHoliday || isWeekend(todayStatus().workDate)" class="text-primary font-semibold">
                                                Giờ tăng ca: <strong>{{ (todayStatus().overtimeHours && todayStatus().overtimeHours! > 0) ? todayStatus().overtimeHours : todayStatus().workHours }} giờ</strong>
                                            </span>
                                            <span *ngIf="!todayStatus().isHoliday && !isWeekend(todayStatus().workDate)">
                                                Tổng giờ làm: <strong>{{ todayStatus().workHours }} giờ</strong>
                                            </span>
                                        </p>
                                        <p *ngIf="!todayStatus().isHoliday && !isWeekend(todayStatus().workDate) && todayStatus().overtimeHours && todayStatus().overtimeHours! > 0" class="mt-1 text-primary">
                                            Tăng ca: <strong>{{ todayStatus().overtimeHours }} giờ</strong>
                                        </p>
                                    </div>
                                    <div *ngIf="todayStatus().reason" class="text-surface-600 dark:text-surface-400 mt-3 p-3 bg-surface-100 dark:bg-surface-800 rounded">
                                        <p class="text-sm font-semibold mb-1">Lý do:</p>
                                        <p class="text-sm">{{ todayStatus().reason }}</p>
                                    </div>
                                    <div *ngIf="todayStatus().adminNote" class="text-surface-600 dark:text-surface-400 mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded">
                                        <p class="text-sm font-semibold mb-1">Ghi chú Admin:</p>
                                        <p class="text-sm">{{ todayStatus().adminNote }}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Nút chấm công thông minh -->
                        <div class="flex justify-center mb-8">
                            <p-button
                                [label]="getButtonLabel()"
                                [icon]="getButtonIcon()"
                                [severity]="getButtonSeverity()"
                                [disabled]="isButtonDisabled()"
                                [loading]="processing()"
                                size="large"
                                [style]="{ 'min-width': '300px', 'height': '80px', 'font-size': '1.5rem' }"
                                (onClick)="handleTimekeeping()"
                            />
                        </div>
                    </p-tabpanel>                

                    <!-- Tab 2: Lịch sử đầy đủ tháng -->
                    <p-tabpanel [value]="1">
                        <div class="card">
                            <div class="flex items-center justify-between mb-4">
                                <h3 class="text-xl font-bold">Bảng chấm công tháng</h3>
                                <div class="flex items-center gap-3">
                                    <p-datepicker 
                                        [(ngModel)]="selectedMonth" 
                                        dateFormat="mm/yy"
                                        [showIcon]="true"
                                        (onSelect)="onMonthChange()"
                                        [showButtonBar]="true"
                                        [appendTo]="'body'"
                                    />
                                    <p-button 
                                        icon="pi pi-refresh" 
                                        [text]="true"
                                        [rounded]="true"
                                        [title]="'Làm mới'"
                                        (click)="loadMonthHistory()"
                                        [loading]="loadingMonthHistory()"
                                    />
                                </div>
                            </div>

                            <p-table
                                [value]="monthHistory()"
                                [loading]="loadingMonthHistory()"
                                [tableStyle]="{ 'min-width': '50rem' }"
                                [paginator]="true"
                                [rows]="31"
                                currentPageReportTemplate="Hiển thị {first} đến {last} trong tổng {totalRecords} bản ghi"
                                [showCurrentPageReport]="true"
                                [rowsPerPageOptions]="[31, 50, 100]"
                            >
                                <ng-template #header>
                                    <tr>
                                        <th style="min-width: 10rem">Ngày</th>
                                        <th style="min-width: 12rem">Giờ vào</th>
                                        <th style="min-width: 12rem">Giờ ra</th>
                                        <th style="min-width: 10rem">Giờ làm</th>
                                        <th style="min-width: 10rem">Tăng ca</th>
                                        <th style="min-width: 10rem">Trạng thái</th>
                                        <th style="min-width: 20rem">Lý do</th>
                                        <th style="min-width: 12rem">Ghi chú</th>
                                    </tr>
                                </ng-template>

                                <ng-template #body let-record>
                                    <tr>
                                        <td>
                                            <div class="font-semibold">{{ formatDate(record.workDate) }}</div>
                                            <div class="text-xs text-surface-500">{{ getDayOfWeek(record.workDate) }}</div>
                                            <div *ngIf="record.isHoliday && record.holidayName" class="mt-1">
                                                <p-tag 
                                                    [value]="record.holidayName" 
                                                    severity="warn"
                                                    styleClass="text-xs"
                                                />
                                            </div>
                                        </td>
                                        <td>
                                            <div *ngIf="record.checkIn">{{ formatTime(record.checkIn) }}</div>
                                            <span *ngIf="!record.checkIn" class="text-surface-400">-</span>
                                            <div *ngIf="!record.isHoliday && record.expectedCheckInTime" class="text-xs text-surface-500">
                                                ({{ record.expectedCheckInTime }})
                                            </div>
                                        </td>
                                        <td>
                                            <div *ngIf="record.checkOut">{{ formatTime(record.checkOut) }}</div>
                                            <span *ngIf="!record.checkOut" class="text-surface-400">-</span>
                                            <div *ngIf="!record.isHoliday && record.expectedCheckOutTime" class="text-xs text-surface-500">
                                                ({{ record.expectedCheckOutTime }})
                                            </div>
                                        </td>
                                        <td>
                                            <div *ngIf="record.workHours || ((record.isHoliday || isWeekend(record.workDate)) && record.overtimeHours)">
                                                <span *ngIf="record.isHoliday || isWeekend(record.workDate)" class="text-primary font-semibold">
                                                    {{ (record.overtimeHours && record.overtimeHours > 0) ? record.overtimeHours : (record.workHours || 0) }} giờ (Tăng ca)
                                                </span>
                                                <span *ngIf="!record.isHoliday && !isWeekend(record.workDate)">
                                                    {{ record.workHours }} giờ
                                                </span>
                                            </div>
                                            <span *ngIf="!record.workHours && (!record.isHoliday && !isWeekend(record.workDate) || !record.overtimeHours)" class="text-surface-400">-</span>
                                            <div *ngIf="!record.isHoliday && !isWeekend(record.workDate) && record.requiredWorkHours" class="text-xs text-surface-500">
                                                (Yêu cầu: {{ record.requiredWorkHours }}h)
                                            </div>
                                        </td>
                                        <td>
                                            <span *ngIf="!record.isHoliday && !isWeekend(record.workDate) && record.overtimeHours && record.overtimeHours > 0" class="text-primary">
                                                {{ record.overtimeHours }} giờ
                                            </span>
                                            <span *ngIf="(record.isHoliday || isWeekend(record.workDate)) && (record.overtimeHours || record.workHours)" class="text-primary">
                                                {{ (record.overtimeHours && record.overtimeHours > 0) ? record.overtimeHours : (record.workHours || 0) }} giờ
                                            </span>
                                            <span *ngIf="(!record.overtimeHours || record.overtimeHours === 0) && (!record.isHoliday && !isWeekend(record.workDate) || (!record.isHoliday && !isWeekend(record.workDate) && !record.workHours))" class="text-surface-400">-</span>
                                        </td>
                                        <td>
                                            <p-tag 
                                                *ngIf="record.checkIn && record.checkOut"
                                                [value]="getStatusLabel(record.status, record.checkIn, record.checkOut, record.expectedCheckInTime, record.expectedCheckOutTime, record.isHoliday, record.workDate)" 
                                                [severity]="getStatusSeverity(record.status, record.checkIn, record.checkOut, record.expectedCheckInTime, record.expectedCheckOutTime, record.isHoliday, record.workDate)" 
                                            />
                                            <span *ngIf="!record.checkIn || !record.checkOut" class="text-surface-400">Chưa chấm công</span>
                                        </td>
                                        <td>
                                            <input 
                                                *ngIf="record.id"
                                                pInputText 
                                                type="text" 
                                                [(ngModel)]="record.reason"
                                                (blur)="updateReason(record)"
                                                placeholder="Nhập lý do..."
                                                class="w-full"
                                                [disabled]="updatingReasons.has(record.id) || isRecordValid(record)"
                                            />
                                            <input 
                                                *ngIf="!record.id"
                                                pInputText 
                                                type="text" 
                                                [(ngModel)]="record.reason"
                                                placeholder="Chưa có dữ liệu"
                                                class="w-full"
                                                disabled
                                            />
                                            <div *ngIf="record.adminNote" class="text-xs text-primary mt-1">
                                                <strong>Admin:</strong> {{ record.adminNote }}
                                            </div>
                                        </td>
                                        <td>
                                            <div *ngIf="record.isHoliday && record.holidayName" class="flex items-center gap-1">
                                                <i class="pi pi-calendar text-yellow-600"></i>
                                                <span class="text-sm text-yellow-700 dark:text-yellow-300">Nghỉ lễ</span>
                                            </div>
                                            <div *ngIf="!record.isHoliday && isWeekend(record.workDate)" class="flex items-center gap-1">
                                                <i class="pi pi-calendar-times text-blue-600"></i>
                                                <span class="text-sm text-blue-700 dark:text-blue-300">{{ getDayOfWeek(record.workDate) }}</span>
                                            </div>
                                            <span *ngIf="!record.isHoliday && !isWeekend(record.workDate)" class="text-surface-400">-</span>
                                        </td>
                                    </tr>
                                </ng-template>

                                <ng-template #emptymessage>
                                    <tr>
                                        <td colspan="8" class="text-center py-8">
                                            <div class="flex flex-col items-center gap-4">
                                                <i class="pi pi-calendar-times text-6xl text-surface-400"></i>
                                                <span class="text-lg text-surface-500">Không có dữ liệu</span>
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
    `
})
export class TimekeepingComponent implements OnInit, OnDestroy {
    private timekeepingApiService = inject(TimekeepingApiService);
    private messageService = inject(MessageService);
    private datePipe = inject(DatePipe);

    todayStatus = signal<TodayStatusResponse>({
        hasRecord: false,
        canCheckIn: true,
        canCheckOut: false,
        isCompleted: false,
        workDate: '',
        checkIn: null,
        checkOut: null,
        status: null,
        actionNeeded: ActionNeeded.CHECK_IN,
        completed: false
    });
    history = signal<TimekeepingRecord[]>([]);
    monthHistory = signal<TimekeepingRecord[]>([]);
    processing = signal<boolean>(false);
    loadingHistory = signal<boolean>(false);
    loadingMonthHistory = signal<boolean>(false);
    activeTab = signal<number>(0);
    updatingReasons = new Set<string | number>();
    
    currentTime = signal<string>('');
    currentDate = signal<string>('');
    selectedMonth: Date = new Date();
    
    private timeInterval?: any;

    async ngOnInit() {
        // Cập nhật thời gian real-time
        this.updateTime();
        this.timeInterval = setInterval(() => this.updateTime(), 1000);
        
        // Load trạng thái hôm nay và lịch sử
        await Promise.all([
            this.loadTodayStatus(),
            this.loadHistory(),
            this.loadMonthHistory()
        ]);
    }

    ngOnDestroy() {
        if (this.timeInterval) {
            clearInterval(this.timeInterval);
        }
    }

    updateTime() {
        const now = new Date();
        this.currentTime.set(
            this.datePipe.transform(now, 'HH:mm:ss') || ''
        );
        const options: Intl.DateTimeFormatOptions = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        this.currentDate.set(
            now.toLocaleDateString('vi-VN', options)
        );
    }

    async loadTodayStatus() {
        try {
            const status = await this.timekeepingApiService.getTodayStatusAsync();
            this.todayStatus.set(status);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải trạng thái chấm công',
                life: 5000
            });
        }
    }

    async loadHistory() {
        this.loadingHistory.set(true);
        try {
            const year = this.selectedMonth.getFullYear();
            const month = this.selectedMonth.getMonth() + 1;
            const records = await this.timekeepingApiService.getHistoryByMonthAsync(year, month);
            this.history.set(records);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải lịch sử chấm công',
                life: 5000
            });
        } finally {
            this.loadingHistory.set(false);
        }
    }

    async handleTimekeeping() {
        const status = this.todayStatus();
        
        if (status.canCheckIn && status.actionNeeded === ActionNeeded.CHECK_IN) {
            await this.doCheckIn();
        } else if (status.checkIn) {
            // Cho phép check out lại nếu đã check in (kể cả khi đã check out trước đó)
            await this.doCheckOut();
        }
    }

    async doCheckIn() {
        this.processing.set(true);
        try {
            const status = this.todayStatus();
            const isWeekendDay = this.isWeekend(status.workDate);
            
            // Nếu là ngày lễ hoặc cuối tuần, gửi status = "Confirmed"
            const requestStatus = (status.isHoliday || isWeekendDay) ? 'Confirmed' : undefined;
            
            const response = await this.timekeepingApiService.checkInAsync(requestStatus);
            // Reload today status để lấy thông tin mới nhất
            await this.loadTodayStatus();
            // Reload lịch sử để cập nhật bản ghi mới
            await this.loadMonthHistory();
            
            this.messageService.add({
                severity: 'success',
                summary: 'Thành công',
                detail: 'Check-in thành công!',
                life: 3000
            });
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể check-in',
                life: 5000
            });
        } finally {
            this.processing.set(false);
        }
    }

    async doCheckOut() {
        this.processing.set(true);
        try {
            const status = this.todayStatus();
            const isWeekendDay = this.isWeekend(status.workDate);
            
            // Nếu là ngày lễ hoặc cuối tuần, gửi status = "Confirmed"
            const requestStatus = (status.isHoliday || isWeekendDay) ? 'Confirmed' : undefined;
            
            const response = await this.timekeepingApiService.checkOutAsync(requestStatus);
            // Reload today status để lấy thông tin mới nhất
            await this.loadTodayStatus();
            
            // Reload lịch sử để cập nhật bản ghi mới
            await this.loadHistory();
            await this.loadMonthHistory();
            
            this.messageService.add({
                severity: 'success',
                summary: 'Thành công',
                detail: 'Check-out thành công!',
                life: 3000
            });
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể check-out',
                life: 5000
            });
        } finally {
            this.processing.set(false);
        }
    }

    onMonthChange() {
        this.loadHistory();
        this.loadMonthHistory();
    }

    async refreshData() {
        await Promise.all([
            this.loadTodayStatus(),
            this.loadHistory(),
            this.loadMonthHistory()
        ]);
    }

    async loadMonthHistory() {
        this.loadingMonthHistory.set(true);
        try {
            const year = this.selectedMonth.getFullYear();
            const month = this.selectedMonth.getMonth() + 1;
            const records = await this.timekeepingApiService.getHistoryByMonthAsync(year, month);
            
            // Tạo danh sách đầy đủ các ngày trong tháng
            // month là 1-based (1-12), Date constructor nhận month là 0-based (0-11)
            const daysInMonth = new Date(year, month, 0).getDate();
            const fullMonthRecords: TimekeepingRecord[] = [];
            
            // Tạo map từ records để dễ tìm kiếm
            const recordsMap = new Map<string, TimekeepingRecord>();
            records.forEach(record => {
                const workDate = record.workDate instanceof Date 
                    ? record.workDate.toISOString().split('T')[0]
                    : typeof record.workDate === 'string' 
                        ? record.workDate.split('T')[0]
                        : '';
                if (workDate) {
                    recordsMap.set(workDate, record);
                }
            });
            
            // Tạo record cho từng ngày trong tháng
            // month - 1 vì Date constructor dùng 0-based month (0-11)
            for (let day = 1; day <= daysInMonth; day++) {
                const date = new Date(year, month - 1, day);
                // Format date thành YYYY-MM-DD để tránh timezone issues
                const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const existingRecord = recordsMap.get(dateStr);
                
                if (existingRecord) {
                    fullMonthRecords.push(existingRecord);
                } else {
                    // Tạo record rỗng cho ngày chưa có dữ liệu
                    fullMonthRecords.push({
                        workDate: dateStr,
                        checkIn: undefined,
                        checkOut: undefined,
                        reason: undefined,
                        status: undefined
                    });
                }
            }
            
            this.monthHistory.set(fullMonthRecords);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải lịch sử chấm công',
                life: 5000
            });
        } finally {
            this.loadingMonthHistory.set(false);
        }
    }

    async updateReason(record: TimekeepingRecord) {
        if (!record.id) {
            return; // Không thể cập nhật nếu chưa có id
        }
        
        this.updatingReasons.add(record.id);
        
        try {
            await this.timekeepingApiService.updateTimekeepingAsync(record.id, {
                reason: record.reason || undefined
            });
            
            this.messageService.add({
                severity: 'success',
                summary: 'Thành công',
                detail: 'Cập nhật lý do thành công',
                life: 3000
            });
            
            // Reload dữ liệu để đảm bảo đồng bộ (chỉ cần loadMonthHistory vì nó đã bao gồm cả loadHistory)
            await this.loadMonthHistory();
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể cập nhật lý do',
                life: 5000
            });
        } finally {
            this.updatingReasons.delete(record.id);
        }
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

    /**
     * Kiểm tra xem có phải ngày lễ hoặc cuối tuần không
     */
    isHolidayOrWeekend(record: TimekeepingRecord | TodayStatusResponse): boolean {
        if ('isHoliday' in record && record.isHoliday) {
            return true;
        }
        if ('workDate' in record && record.workDate) {
            return this.isWeekend(record.workDate);
        }
        return false;
    }

    /**
     * Kiểm tra xem record chấm công có hợp lệ không (đã check in và check out đúng giờ)
     */
    isRecordValid(record: TimekeepingRecord): boolean {
        if (!record.checkIn || !record.checkOut) {
            return false;
        }
        
        // Kiểm tra nếu status là COMPLETED
        if (record.status && record.status.toUpperCase() === 'COMPLETED') {
            return true;
        }
        
        // Kiểm tra bằng cách so sánh với expected times
        return this.isCompletedByTime(
            record.checkIn, 
            record.checkOut, 
            record.expectedCheckInTime, 
            record.expectedCheckOutTime
        );
    }

    getButtonLabel(): string {
        const status = this.todayStatus();
        
        if (!status.hasRecord || !status.checkIn) {
            return 'CHECK IN';
        }
        
        // Nếu đã check out rồi, cho phép check out lại
        if (status.checkOut) {
            return 'CHECK OUT LẠI';
        }
        
        return 'CHECK OUT';
    }

    getButtonIcon(): string {
        const status = this.todayStatus();
        
        if (!status.hasRecord || !status.checkIn) {
            return 'pi pi-sign-in';
        }
        
        // Nếu đã check out, icon vẫn là sign-out nhưng label là "CHECK OUT LẠI"
        return 'pi pi-sign-out';
    }

    getButtonSeverity(): 'success' | 'warn' | 'secondary' {
        const status = this.todayStatus();
        
        if (!status.hasRecord || !status.checkIn) {
            return 'success'; // CHECK IN
        }
        
        // Check out hoặc check out lại
        return 'warn';
    }

    isButtonDisabled(): boolean {
        const status = this.todayStatus();
        // Chỉ disable nếu chưa check in và không thể check in
        // Nếu đã check in rồi thì luôn cho phép check out (hoặc check out lại)
        return !status.canCheckIn && !status.checkIn;
    }

    getStatusMessage(): string {
        const status = this.todayStatus();
        const isWeekendDay = this.isWeekend(status.workDate);
        
        // Nếu là ngày nghỉ lễ, hiển thị thông báo đặc biệt
        if (status.isHoliday && status.holidayName) {
            if (!status.hasRecord) {
                return `Hôm nay là ${status.holidayName} - Ngày nghỉ lễ`;
            }
            if (status.checkIn && status.checkOut) {
                return `${status.holidayName}: Bạn đã chấm công - Check-in ${this.formatTime(status.checkIn)} | Check-out ${this.formatTime(status.checkOut)}`;
            }
            if (status.checkIn) {
                return `${status.holidayName}: Bạn đã check-in lúc ${this.formatTime(status.checkIn)}`;
            }
            return `Hôm nay là ${status.holidayName} - Ngày nghỉ lễ`;
        }
        
        // Nếu là cuối tuần, hiển thị thông báo đặc biệt
        if (isWeekendDay) {
            const dayName = this.getDayOfWeek(status.workDate);
            if (!status.hasRecord) {
                return `Hôm nay là ${dayName} - Ngày cuối tuần`;
            }
            if (status.checkIn && status.checkOut) {
                return `${dayName}: Bạn đã chấm công - Check-in ${this.formatTime(status.checkIn)} | Check-out ${this.formatTime(status.checkOut)}`;
            }
            if (status.checkIn) {
                return `${dayName}: Bạn đã check-in lúc ${this.formatTime(status.checkIn)}`;
            }
            return `Hôm nay là ${dayName} - Ngày cuối tuần`;
        }
        
        if (!status.hasRecord) {
            return 'Hôm nay bạn chưa chấm công';
        }
        
        if (status.checkIn && status.checkOut) {
            const isCompleted = status.isCompleted !== undefined ? status.isCompleted : this.isCompletedByTime(status.checkIn, status.checkOut, status.expectedCheckInTime, status.expectedCheckOutTime);
            if (isCompleted) {
                return `Bạn đã hoàn thành chấm công: Check-in ${this.formatTime(status.checkIn)} | Check-out ${this.formatTime(status.checkOut)}`;
            }
            return `Bạn đã check-in lúc: ${this.formatTime(status.checkIn)} | Check-out lúc: ${this.formatTime(status.checkOut)}. Bạn có thể check-out lại để cập nhật giờ ra.`;
        }
        
        if (status.checkIn) {
            return `Bạn đã check-in lúc: ${this.formatTime(status.checkIn)}`;
        }
        
        return 'Hôm nay bạn chưa chấm công';
    }

    /**
     * Kiểm tra xem có đủ điều kiện COMPLETED không (check in <= expectedCheckInTime và check out >= expectedCheckOutTime)
     */
    isCompletedByTime(checkIn: string | Date, checkOut: string | Date, expectedCheckInTime?: string, expectedCheckOutTime?: string): boolean {
        if (!checkIn || !checkOut) return false;
        
        const checkInTime = checkIn instanceof Date ? checkIn : new Date(checkIn);
        const checkOutTime = checkOut instanceof Date ? checkOut : new Date(checkOut);
        
        // Nếu có expectedCheckInTime và expectedCheckOutTime, sử dụng chúng
        // Nếu không, mặc định là 8:00 và 17:00
        const expectedCheckIn = expectedCheckInTime || '08:00:00';
        const expectedCheckOut = expectedCheckOutTime || '17:00:00';
        
        // Parse expectedCheckInTime (format: "HH:mm:ss" hoặc "HH:mm")
        const [expectedInHour, expectedInMinute] = expectedCheckIn.split(':').map(Number);
        
        // Parse expectedCheckOutTime
        const [expectedOutHour, expectedOutMinute] = expectedCheckOut.split(':').map(Number);
        
        // Lấy giờ và phút từ check in/out thực tế
        const checkInHour = checkInTime.getHours();
        const checkInMinute = checkInTime.getMinutes();
        const checkOutHour = checkOutTime.getHours();
        const checkOutMinute = checkOutTime.getMinutes();
        
        // So sánh check in <= expected check in (chỉ so sánh giờ và phút)
        // Chuyển đổi sang phút để so sánh dễ dàng hơn
        const checkInMinutes = checkInHour * 60 + checkInMinute;
        const expectedInMinutes = expectedInHour * 60 + (expectedInMinute || 0);
        
        // So sánh check out >= expected check out
        const checkOutMinutes = checkOutHour * 60 + checkOutMinute;
        const expectedOutMinutes = expectedOutHour * 60 + (expectedOutMinute || 0);
        
        // Check in <= expected check in và check out >= expected check out
        return checkInMinutes <= expectedInMinutes && checkOutMinutes >= expectedOutMinutes;
    }

    getStatusCardClass(): string {
        const status = this.todayStatus();
        const isWeekendDay = this.isWeekend(status.workDate);
        
        // Nếu là ngày lễ hoặc cuối tuần và có check in và check out, hiển thị màu primary (hoàn thành)
        if ((status.isHoliday || isWeekendDay) && status.hasRecord && status.checkIn && status.checkOut) {
            return 'text-primary';
        }
        
        if (status.hasRecord && status.checkIn && status.checkOut) {
            // Nếu đủ điều kiện COMPLETED, hiển thị màu primary
            if (this.isCompletedByTime(status.checkIn, status.checkOut, status.expectedCheckInTime, status.expectedCheckOutTime)) {
                return 'text-primary';
            }
            return 'text-success';
        }
        
        if (status.hasRecord && status.checkIn) {
            return 'text-success';
        }
        
        return 'text-surface-600';
    }

    formatDate(date: string | Date | null | undefined): string {
        if (!date) return '-';
        return this.datePipe.transform(date, 'dd/MM/yyyy') || '-';
    }

    formatTime(time: string | Date | null | undefined): string {
        if (!time) return '-';
        return this.datePipe.transform(time, 'HH:mm:ss') || '-';
    }

    getStatusLabel(status?: string | null, checkIn?: string | Date, checkOut?: string | Date, expectedCheckInTime?: string, expectedCheckOutTime?: string, isHoliday?: boolean | null, workDate?: string | Date): string {
        // Kiểm tra status từ API trước (ưu tiên cao nhất)
        if (status) {
            switch (status.toUpperCase()) {
                case 'PENDING':
                    return 'Chờ xác nhận';
                case 'COMPLETED':
                    return 'Hoàn thành';
                case 'CONFIRMED':
                    return 'Đã xác nhận';
                case 'ERROR':
                    return 'Lỗi';
                default:
                    // Nếu status không phải các giá trị trên, tiếp tục kiểm tra logic khác
                    break;
            }
        }
        
        // Nếu là ngày lễ hoặc cuối tuần và có check in và check out, hiển thị "Đã xác nhận"
        // (chỉ khi không có status rõ ràng từ API)
        if (checkIn && checkOut) {
            if (isHoliday) {
                return 'Đã xác nhận';
            }
            if (workDate && this.isWeekend(workDate)) {
                return 'Đã xác nhận';
            }
        }
        
        // Nếu không có status hoặc status không rõ ràng, kiểm tra điều kiện COMPLETED dựa trên thời gian
        if (checkIn && checkOut && this.isCompletedByTime(checkIn, checkOut, expectedCheckInTime, expectedCheckOutTime)) {
            return 'Hoàn thành';
        }
        
        if (!status) return 'Chưa xác định';
        return status;
    }

    getStatusSeverity(status?: string | null, checkIn?: string | Date, checkOut?: string | Date, expectedCheckInTime?: string, expectedCheckOutTime?: string, isHoliday?: boolean | null, workDate?: string | Date): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | null | undefined {
        // Kiểm tra status từ API trước (ưu tiên cao nhất)
        if (status) {
            switch (status.toUpperCase()) {
                case 'PENDING':
                    return 'warn';
                case 'COMPLETED':
                case 'CONFIRMED':
                    return 'success';
                case 'ERROR':
                    return 'danger';
                default:
                    // Nếu status không phải các giá trị trên, tiếp tục kiểm tra logic khác
                    break;
            }
        }
        
        // Nếu là ngày lễ hoặc cuối tuần và có check in và check out, hiển thị success
        // (chỉ khi không có status rõ ràng từ API)
        if (checkIn && checkOut) {
            if (isHoliday) {
                return 'success';
            }
            if (workDate && this.isWeekend(workDate)) {
                return 'success';
            }
        }
        
        // Nếu không có status hoặc status không rõ ràng, kiểm tra điều kiện COMPLETED dựa trên thời gian
        if (checkIn && checkOut && this.isCompletedByTime(checkIn, checkOut, expectedCheckInTime, expectedCheckOutTime)) {
            return 'success';
        }
        
        return null;
    }
}

