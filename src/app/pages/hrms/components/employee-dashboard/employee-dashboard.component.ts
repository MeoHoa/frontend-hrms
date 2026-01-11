import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { TableModule } from 'primeng/table';
import { ChartModule } from 'primeng/chart';
import { AvatarModule } from 'primeng/avatar';
import { ProgressBarModule } from 'primeng/progressbar';
import { SkeletonModule } from 'primeng/skeleton';
import { RippleModule } from 'primeng/ripple';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { firstValueFrom } from 'rxjs';
import { TodayStatusResponse, TimekeepingRecord } from '../../../../core/models/timekeeping.model';
import { ScheduleResponse } from '../../../../core/models/schedule.model';
import { LeaveRequestResponse } from '../../../../core/models/leave-request.model';
import { TimekeepingApiService } from '../../services/timekeeping-api.service';
import { ScheduleApiService } from '../../services/schedule-api.service';
import { LeaveRequestApiService } from '../../services/leave-request-api.service';

type TagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary';

interface SummaryCard {
    label: string;
    value: string;
    helper: string;
    icon: string;
    severity: TagSeverity;
}

@Component({
    selector: 'app-employee-dashboard',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        ButtonModule,
        CardModule,
        TagModule,
        TableModule,
        ChartModule,
        AvatarModule,
        ProgressBarModule,
        SkeletonModule,
        RippleModule,
        ToastModule
    ],
    providers: [DatePipe, MessageService],
    template: `
        <p-toast />
        <div class="page space-y-6">
            <div class="flex flex-wrap items-center justify-between gap-4">
                <div>
                </div>
                <div class="flex flex-wrap gap-2">
                    <p-button label="Chấm công" icon="pi pi-clock" routerLink="/hrms/timekeeping" />
                    <p-button label="Xin nghỉ" icon="pi pi-envelope" severity="secondary" [text]="true" routerLink="/hrms/leave-requests" />
                </div>
            </div>

            <ng-container *ngIf="!loading(); else summarySkeleton">
                <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mb-6 auto-rows-fr">
                    <div
                        class="card shadow-sm border border-surface-200 dark:border-surface-800 h-full flex flex-col justify-between"
                        *ngFor="let card of summaryCards(); trackBy: trackByLabel"
                    >
                        <div class="flex items-center justify-between mb-3">
                            <div>
                                <p class="text-sm text-color-secondary m-0">{{ card.label }}</p>
                                <h3 class="text-2xl font-bold m-0">{{ card.value }}</h3>
                            </div>
                            <span class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary">
                                <i class="{{ card.icon }}"></i>
                            </span>
                        </div>
                        <p-tag [value]="card.helper" [severity]="card.severity"></p-tag>
                    </div>
                </div>
            </ng-container>
            <ng-template #summarySkeleton>
                <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mb-1">
                    <div class="card" *ngFor="let _ of [1, 2, 3, 4]">
                        <p-skeleton height="120px"></p-skeleton>
                    </div>
                </div>
            </ng-template>

            <div class="grid gap-4 xl:grid-cols-3 auto-rows-[minmax(0,1fr)]">
                <div class="card h-full flex flex-col max-h-[520px] overflow-hidden">
                    <div class="flex items-center justify-between mb-4">
                        <div>
                            <h3 class="text-xl font-semibold m-0">Chấm công hôm nay</h3>
                            <p class="text-sm text-color-secondary m-0">{{ todayStatus()?.workDate | date: 'EEEE, dd/MM' }}</p>
                        </div>
                        <p-tag
                            *ngIf="todayStatus() as status"
                            [value]="getStatusLabel(status.status)"
                            [severity]="getStatusSeverity(status.status)"
                        ></p-tag>
                    </div>

                    <div class="flex-1 overflow-auto" *ngIf="todayStatus(); else emptyToday">
                        <div
                            class="p-4 rounded-2xl mb-4"
                            [ngClass]="{
                                'bg-green-50 text-green-700': todayStatus()?.status === 'Confirmed',
                                'bg-yellow-50 text-yellow-700': todayStatus()?.status === 'Pending',
                                'bg-red-50 text-red-700': todayStatus()?.status === 'Error' || todayStatus()?.reason
                            }"
                        >
                            <p class="font-semibold m-0">
                                {{ getTodayStatusMessage(todayStatus()!) }}
                            </p>
                            <p class="text-sm m-0" *ngIf="todayStatus()?.holidayName">
                                {{ todayStatus()?.holidayName }}
                            </p>
                        </div>

                        <div class="grid grid-cols-2 gap-3">
                            <div class="border border-surface-200 rounded-2xl p-3">
                                <p class="text-sm text-color-secondary m-0">Check-in</p>
                                <p class="text-2xl font-semibold m-0">{{ formatTime(todayStatus()?.checkIn) }}</p>
                            </div>
                            <div class="border border-surface-200 rounded-2xl p-3">
                                <p class="text-sm text-color-secondary m-0">Check-out</p>
                                <p class="text-2xl font-semibold m-0">{{ formatTime(todayStatus()?.checkOut) }}</p>
                            </div>
                            <div class="border border-surface-200 rounded-2xl p-3">
                                <p class="text-sm text-color-secondary m-0">Giờ làm</p>
                                <p class="text-2xl font-semibold m-0">{{ formatHours(todayStatus()?.workHours) }}</p>
                            </div>
                            <div class="border border-surface-200 rounded-2xl p-3">
                                <p class="text-sm text-color-secondary m-0">Giờ tăng ca</p>
                                <p class="text-2xl font-semibold m-0">{{ formatHours(todayStatus()?.overtimeHours) }}</p>
                            </div>
                        </div>

                        <div class="mt-4 flex gap-3">
                            <p-button
                                label="Check-in"
                                icon="pi pi-sign-in"
                                [disabled]="!todayStatus()?.canCheckIn"
                                routerLink="/hrms/timekeeping"
                            ></p-button>
                            <p-button
                                label="Check-out"
                                icon="pi pi-sign-out"
                                severity="secondary"
                                [disabled]="!todayStatus()?.canCheckOut"
                                routerLink="/hrms/timekeeping"
                            ></p-button>
                        </div>
                    </div>
                    <ng-template #emptyToday>
                        <div class="flex-1 flex items-center justify-center text-color-secondary text-sm">
                            Không có dữ liệu hôm nay
                        </div>
                    </ng-template>
                </div>

                <div class="card h-full flex flex-col max-h-[520px] overflow-hidden">
                    <div class="flex items-center justify-between mb-4">
                        <div>
                            <h3 class="text-xl font-semibold m-0">Xu hướng giờ làm</h3>
                            <p class="text-sm text-color-secondary m-0">7 bản ghi gần nhất</p>
                        </div>
                    </div>
                    <div class="flex-1 flex flex-col overflow-hidden">
                        <ng-container *ngIf="historyChartData(); else chartPlaceholder">
                            <div class="shrink-0">
                                <p-chart type="line" [data]="historyChartData()" [options]="historyChartOptions()" height="240px" />
                            </div>
                        </ng-container>
                    </div>
                    <ng-template #chartPlaceholder>
                        <div class="flex-1 flex items-center justify-center text-color-secondary text-sm">Chưa có dữ liệu</div>
                    </ng-template>
                </div>

                <div class="card h-full flex flex-col max-h-[520px] overflow-hidden">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-xl font-semibold m-0">Ca làm sắp tới</h3>
                        <p-button icon="pi pi-calendar" [text]="true" [rounded]="true" routerLink="/hrms/schedule"></p-button>
                    </div>
                    <div class="space-y-3 flex-1 overflow-auto" *ngIf="upcomingShifts().length; else emptySchedule">
                        <div
                            class="border border-surface-200 dark:border-surface-800 rounded-2xl p-3"
                            *ngFor="let shift of upcomingShifts(); trackBy: trackByShift"
                        >
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="font-semibold m-0">{{ shift.title || 'Ca làm' }}</p>
                                    <p class="text-sm text-color-secondary m-0">
                                        {{ shift.workDate | date: 'EEEE, dd/MM' }}
                                    </p>
                                </div>
                                <p-tag [value]="formatShiftTime(shift)" severity="info"></p-tag>
                            </div>
                            <p class="text-sm text-color-secondary m-0" *ngIf="shift.meetingRoom">Địa điểm: {{ shift.meetingRoom }}</p>
                        </div>
                    </div>
                    <ng-template #emptySchedule>
                        <div class="flex-1 flex items-center justify-center text-sm text-color-secondary">Chưa có lịch mới</div>
                    </ng-template>
                </div>
            </div>

            <div class="grid gap-4 lg:grid-cols-2 auto-rows-[minmax(0,1fr)]">
                <div class="card h-full flex flex-col max-h-[520px] overflow-hidden">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-xl font-semibold m-0">Lịch sử chấm công</h3>
                        <p-button icon="pi pi-table" [text]="true" [rounded]="true" routerLink="/hrms/timekeeping"></p-button>
                    </div>
                    <div class="flex-1 overflow-auto">
                        <p-table
                            [value]="recentRecords()"
                            [tableStyle]="{ 'min-width': '100%' }"
                            [styleClass]="'p-datatable-sm'"
                            *ngIf="recentRecords().length; else emptyHistory"
                        >
                            <ng-template #header>
                                <tr>
                                    <th>Ngày</th>
                                    <th>Giờ làm</th>
                                    <th>Tăng ca</th>
                                    <th>Trạng thái</th>
                                </tr>
                            </ng-template>
                            <ng-template #body let-row>
                                <tr>
                                    <td>
                                        <div class="flex flex-col">
                                            <span class="font-medium">{{ row.workDate | date: 'dd/MM' }}</span>
                                            <small class="text-color-secondary">{{ row.workDate | date: 'EEEE' }}</small>
                                        </div>
                                    </td>
                                    <td>{{ formatHours(row.workHours) }}</td>
                                    <td>{{ formatHours(row.overtimeHours) }}</td>
                                    <td>
                                        <p-tag [value]="getStatusLabel(row.status)" [severity]="getStatusSeverity(row.status)"></p-tag>
                                    </td>
                                </tr>
                            </ng-template>
                        </p-table>
                    </div>
                    <ng-template #emptyHistory>
                        <div class="flex-1 flex items-center justify-center text-sm text-color-secondary">
                            Chưa có dữ liệu lịch sử
                        </div>
                    </ng-template>
                </div>

                <div class="card h-full flex flex-col max-h-[520px] overflow-hidden">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-xl font-semibold m-0">Đơn nghỉ gần đây</h3>
                        <p-button icon="pi pi-plus" label="Xin nghỉ" size="small" routerLink="/hrms/leave-requests"></p-button>
                    </div>
                    <div class="space-y-3 flex-1 overflow-auto" *ngIf="leaveRequests().length; else emptyLeave">
                        <div
                            class="border border-surface-200 dark:border-surface-800 rounded-2xl p-3"
                            *ngFor="let request of leaveRequests(); trackBy: trackByLeave"
                        >
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="font-semibold m-0">{{ request.leaveType || 'Nghỉ phép' }}</p>
                                    <p class="text-sm text-color-secondary m-0">
                                        {{ request.fromDate | date: 'dd/MM' }} - {{ request.toDate | date: 'dd/MM' }}
                                    </p>
                                </div>
                                <p-tag [value]="getStatusLabel(request.status)" [severity]="getStatusSeverity(request.status)"></p-tag>
                            </div>
                            <p class="text-sm text-color-secondary m-0" *ngIf="request.reason">
                                {{ request.reason }}
                            </p>
                        </div>
                    </div>
                    <ng-template #emptyLeave>
                        <div class="flex-1 flex items-center justify-center text-sm text-color-secondary">Chưa có đơn nghỉ</div>
                    </ng-template>
                </div>
            </div>
        </div>
    `
})
export class EmployeeDashboardComponent implements OnInit {
    private timekeepingApi = inject(TimekeepingApiService);
    private scheduleApi = inject(ScheduleApiService);
    private leaveApi = inject(LeaveRequestApiService);
    private datePipe = inject(DatePipe);
    private messageService = inject(MessageService);

    loading = signal<boolean>(false);
    todayStatus = signal<TodayStatusResponse | null>(null);
    recentRecords = signal<TimekeepingRecord[]>([]);
    upcomingShifts = signal<ScheduleResponse[]>([]);
    leaveRequests = signal<LeaveRequestResponse[]>([]);

    summaryCards = computed<SummaryCard[]>(() => {
        const status = this.todayStatus();
        const records = this.recentRecords();
        const leaves = this.leaveRequests();
        const shifts = this.upcomingShifts();
        const todayHours = status?.workHours ?? 0;
        const overtimeMonth = this.calculateMonthlyOvertime(records);
        const pendingLeaves = leaves.filter((req) => this.normalizeStatus(req.status) === 'PENDING').length;
        const nextShift = shifts.length ? shifts[0] : null;

        return [
            {
                label: 'Giờ làm hôm nay',
                value: `${this.formatHours(todayHours)}`,
                helper: status?.expectedCheckInTime
                    ? `Ca ${status.expectedCheckInTime} - ${status.expectedCheckOutTime || ''}`
                    : 'Chưa có ca',
                icon: 'pi pi-clock',
                severity: 'success'
            },
            {
                label: 'Tăng ca tháng này',
                value: `${this.formatHours(overtimeMonth)}`,
                helper: 'Tính trong 30 ngày gần nhất',
                icon: 'pi pi-bolt',
                severity: 'warn'
            },
            {
                label: 'Đơn nghỉ chờ duyệt',
                value: pendingLeaves.toString(),
                helper: `${leaves.length} đơn gần đây`,
                icon: 'pi pi-inbox',
                severity: pendingLeaves > 0 ? 'info' : 'secondary'
            },
            {
                label: 'Ca tiếp theo',
                value: nextShift ? this.formatShiftTime(nextShift) : 'Không có',
                helper: nextShift ? this.formatDate(nextShift.workDate) : 'Kiểm tra lịch làm việc',
                icon: 'pi pi-calendar',
                severity: nextShift ? 'info' : 'secondary'
            }
        ];
    });

    historyChartData = computed(() => {
        const records = this.recentRecords();
        if (!records || !records.length) {
            return null;
        }
        const sorted = [...records].sort((a, b) => new Date(a.workDate).getTime() - new Date(b.workDate).getTime());
        return {
            labels: sorted.map((item) => this.datePipe.transform(item.workDate, 'dd/MM')),
            datasets: [
                {
                    label: 'Giờ làm',
                    data: sorted.map((item) => Number(item.workHours || 0)),
                    borderColor: this.getColorToken('--primary-500', '#6366F1'),
                    backgroundColor: 'transparent',
                    pointBackgroundColor: this.getColorToken('--primary-500', '#6366F1'),
                    tension: 0.3
                },
                {
                    label: 'Giờ yêu cầu',
                    data: sorted.map((item) => Number(item.requiredWorkHours || 0)),
                    borderColor: this.getColorToken('--surface-500', '#94A3B8'),
                    backgroundColor: 'transparent',
                    borderDash: [5, 5],
                    pointRadius: 0,
                    tension: 0.3
                }
            ]
        };
    });

    historyChartOptions = computed(() => {
        return {
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: this.getColorToken('--text-color-secondary', '#94A3B8')
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: this.getColorToken('--text-color-secondary', '#94A3B8')
                    }
                }
            }
        };
    });

    ngOnInit(): void {
        this.loadDashboard();
    }

    async loadDashboard(): Promise<void> {
        this.loading.set(true);
        try {
            const [today, history, schedule, leaves] = await Promise.all([
                this.timekeepingApi.getTodayStatusAsync(),
                this.timekeepingApi.getMyHistoryAsync(0, 10),
                this.scheduleApi.getMyScheduleAsync(),
                this.leaveApi.getMyRequestsAsync(undefined, undefined, undefined)
            ]);

            this.todayStatus.set(today);
            this.recentRecords.set(history.content?.slice(0, 7) || []);
            this.upcomingShifts.set(this.extractUpcomingShifts(schedule));
            this.leaveRequests.set((leaves || []).slice(0, 5));
        } catch (error) {
            console.error('Failed to load employee dashboard', error);
            this.messageService.add({
                severity: 'warn',
                summary: 'Thông báo',
                detail: 'Không thể tải dữ liệu dashboard nhân viên. Vui lòng thử lại sau.'
            });
        } finally {
            this.loading.set(false);
        }
    }

    private extractUpcomingShifts(shifts: ScheduleResponse[] | undefined | null): ScheduleResponse[] {
        if (!shifts || !shifts.length) {
            return [];
        }
        const today = new Date();
        return shifts
            .filter((shift) => new Date(shift.workDate) >= new Date(today.getFullYear(), today.getMonth(), today.getDate()))
            .sort((a, b) => new Date(a.workDate).getTime() - new Date(b.workDate).getTime())
            .slice(0, 4);
    }

    private calculateMonthlyOvertime(records: TimekeepingRecord[]): number {
        if (!records || !records.length) {
            return 0;
        }
        const now = new Date();
        return records
            .filter((record) => {
                const date = new Date(record.workDate);
                return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
            })
            .reduce((sum, record) => sum + (record.overtimeHours || 0), 0);
    }

    getStatusSeverity(status: string | null | undefined): TagSeverity {
        switch (this.normalizeStatus(status)) {
            case 'CONFIRMED':
            case 'APPROVED':
                return 'success';
            case 'PENDING':
                return 'info';
            case 'REJECTED':
            case 'ERROR':
                return 'danger';
            case 'HOLIDAY':
                return 'warn';
            default:
                return 'secondary';
        }
    }

    getStatusLabel(status: string | null | undefined): string {
        switch (this.normalizeStatus(status)) {
            case 'CONFIRMED':
                return 'Hoàn tất';
            case 'PENDING':
                return 'Chờ xử lý';
            case 'ERROR':
                return 'Lỗi';
            case 'APPROVED':
                return 'Đã duyệt';
            case 'REJECTED':
                return 'Từ chối';
            case 'HOLIDAY':
                return 'Ngày lễ';
            default:
                return status || 'Không xác định';
        }
    }

    getTodayStatusMessage(status: TodayStatusResponse): string {
        if (status.isHoliday) {
            return `Hôm nay là ${status.holidayName || 'ngày nghỉ lễ'}`;
        }
        if (status.canCheckIn) {
            return 'Bạn có thể check-in';
        }
        if (status.canCheckOut) {
            return 'Bạn có thể check-out';
        }
        if (status.isCompleted) {
            return 'Đã hoàn thành ca làm hôm nay';
        }
        return 'Đang chờ cập nhật';
    }

    formatTime(value?: string | Date | null): string {
        if (!value) return '--:--';
        return this.datePipe.transform(value, 'HH:mm') || '--:--';
    }

    formatHours(value?: number | null): string {
        if (value === null || value === undefined) return '0h';
        return `${(value || 0).toFixed(1)}h`;
    }

    formatShiftTime(shift: ScheduleResponse): string {
        if (shift.fromHour && shift.toHour) {
            return `${shift.fromHour.substring(0, 5)} - ${shift.toHour.substring(0, 5)}`;
        }
        return 'Cả ngày';
    }

    formatDate(value?: string | Date | null): string {
        if (!value) return '';
        return this.datePipe.transform(value, 'EEEE, dd/MM') || '';
    }

    trackByShift(_index: number, shift: ScheduleResponse): number | string {
        return shift.workId || `${shift.workDate}-${shift.fromHour}`;
    }

    trackByLeave(_index: number, request: LeaveRequestResponse): number | string {
        return request.requestId || `${request.fromDate}-${request.toDate}`;
    }

    trackByLabel(_index: number, card: SummaryCard): string {
        return card.label;
    }

    private normalizeStatus(status: string | null | undefined): string {
        return (status || '').trim().toUpperCase();
    }

    private getColorToken(varName: string, fallback: string): string {
        const value = getComputedStyle(document.documentElement).getPropertyValue(varName);
        return value && value.trim().length ? value.trim() : fallback;
    }
}

