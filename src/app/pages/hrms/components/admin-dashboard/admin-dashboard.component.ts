import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ProgressBarModule } from 'primeng/progressbar';
import { AvatarModule } from 'primeng/avatar';
import { DividerModule } from 'primeng/divider';
import { SkeletonModule } from 'primeng/skeleton';
import { RippleModule } from 'primeng/ripple';
import { ToolbarModule } from 'primeng/toolbar';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { firstValueFrom } from 'rxjs';
import {
    AdminDashboardSummary,
    HolidayHighlight,
    PendingApprovalItem,
    ScheduleCoverageItem,
    TimekeepingOverviewItem,
    TopOvertimeEmployee,
    OvertimeTrendPoint
} from '../../../../core/models/admin-dashboard.model';
import { AdminDashboardApiService } from '../../services/admin-dashboard-api.service';

type TagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary';

@Component({
    selector: 'app-admin-dashboard',
    standalone: true,
    imports: [
        CommonModule,
        CardModule,
        ButtonModule,
        ChartModule,
        TableModule,
        TagModule,
        ProgressBarModule,
        AvatarModule,
        DividerModule,
        SkeletonModule,
        RippleModule,
        ToolbarModule,
        ToastModule
    ],
    providers: [DatePipe, MessageService],
    template: `
        <p-toast />

        <div class="page">
            <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                </div>
                <div class="flex items-center gap-2">
                    <p-button icon="pi pi-refresh" label="Làm mới" [loading]="loading()" (click)="loadDashboard()" />
                    <p-button icon="pi pi-download" label="Xuất báo cáo" severity="secondary" [text]="true" />
                </div>
            </div>

            <!-- Summary Cards -->
            <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mb-6 auto-rows-fr">
                <ng-container *ngIf="summary(); else summarySkeleton">
                    <div
                        class="card shadow-sm border border-surface-200 dark:border-surface-800 h-full flex flex-col justify-between"
                        *ngFor="let item of summaryCards"
                    >
                        <div class="flex items-center justify-between mb-4">
                            <div>
                                <p class="text-sm text-color-secondary m-0">{{ item.label }}</p>
                                <h3 class="text-2xl font-bold m-0">{{ item.value }}</h3>
                            </div>
                            <span class="inline-flex items-center justify-center rounded-full w-12 h-12 bg-primary/10 text-primary">
                                <i class="{{ item.icon }} text-lg"></i>
                            </span>
                        </div>
                        <p-tag [value]="item.trendLabel" [severity]="item.trend > 0 ? 'success' : item.trend < 0 ? 'danger' : 'secondary'"></p-tag>
                    </div>
                </ng-container>
            </div>
            <ng-template #summarySkeleton>
                <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mb-6">
                    <div class="card" *ngFor="let _ of [1, 2, 3, 4]">
                        <p-skeleton height="120px"></p-skeleton>
                    </div>
                </div>
            </ng-template>

            <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3 auto-rows-[minmax(0,1fr)]">
                <!-- Timekeeping Overview -->
                <div class="card h-full flex flex-col max-h-[550px] overflow-hidden">
                    <div class="flex items-center justify-between mb-4">
                        <div>
                            <h3 class="text-xl font-semibold m-0">Tình trạng chấm công</h3>
                            <p class="text-sm text-color-secondary m-0">Theo 7 ngày gần nhất</p>
                        </div>
                    </div>
                    <div class="flex-1 flex flex-col gap-4 overflow-hidden">
                        <ng-container *ngIf="timekeepingChartData(); else chartSkeleton">
                            <div class="shrink-0">
                                <p-chart type="doughnut" [data]="timekeepingChartData()" [options]="doughnutOptions" height="240px" />
                            </div>
                            <div class="grid grid-cols-2 gap-3 overflow-auto pr-1">
                                <div
                                    class="flex flex-col gap-1 rounded-lg border border-surface-200 dark:border-surface-800 p-3"
                                    *ngFor="let overview of timekeepingOverview()"
                                >
                                    <div class="flex items-center justify-between">
                                        <span class="font-medium">{{ getStatusLabel(overview.status) }}</span>
                                        <p-tag [value]="overview.count.toString()" [severity]="getStatusSeverity(overview.status)" />
                                    </div>
                                    <div class="text-sm text-color-secondary">{{ overview.percentage | number: '1.0-1' }}%</div>
                                </div>
                            </div>
                        </ng-container>
                    </div>
                </div>

                <!-- Overtime Trend -->
                <div class="card h-full flex flex-col max-h-[550px] overflow-hidden">
                    <div class="flex items-center justify-between mb-4">
                        <div>
                            <h3 class="text-xl font-semibold m-0">Giờ tăng ca</h3>
                            <p class="text-sm text-color-secondary m-0">Xu hướng 14 ngày</p>
                        </div>
                    </div>
                    <div class="flex-1 flex flex-col overflow-hidden">
                        <ng-container *ngIf="overtimeChartData(); else chartSkeleton">
                            <div class="shrink-0">
                                <p-chart type="line" [data]="overtimeChartData()" [options]="overtimeChartOptions()" height="240px" />
                            </div>
                        </ng-container>
                    </div>
                </div>

                <!-- Upcoming Holidays -->
                <div class="card h-full flex flex-col max-h-[550px] overflow-hidden">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-xl font-semibold m-0">Ngày lễ sắp tới</h3>
                        <p-button icon="pi pi-calendar" [text]="true" [rounded]="true"></p-button>
                    </div>
                    <div class="space-y-4 flex-1 overflow-auto" *ngIf="upcomingHolidays().length; else emptyHoliday">
                        <div
                            *ngFor="let holiday of upcomingHolidays(); trackBy: trackByHoliday"
                            class="p-3 rounded-xl border border-surface-200 dark:border-surface-800 flex items-center justify-between"
                        >
                            <div>
                                <p class="font-semibold m-0">{{ holiday.holidayName }}</p>
                                <p class="text-sm text-color-secondary m-0">{{ formatDate(holiday.holidayDate, 'fullDate') }}</p>
                            </div>
                            <p-tag [value]="getHolidayCountdown(holiday)" severity="info"></p-tag>
                        </div>
                    </div>
                    <ng-template #emptyHoliday>
                        <p class="text-sm text-color-secondary m-0 flex-1 flex items-center">Chưa có cấu hình ngày lễ sắp tới</p>
                    </ng-template>
                </div>

                <!-- Pending Approvals -->
                <div class="card h-full flex flex-col max-h-[550px] overflow-hidden">
                    <div class="flex items-center justify-between mb-4">
                        <div>
                            <h3 class="text-xl font-semibold m-0">Việc cần duyệt</h3>
                            <p class="text-sm text-color-secondary m-0">Thời gian phản hồi trung bình: 1.8h</p>
                        </div>
                        <div class="flex gap-2">
                            <p-button 
                                label="Tất cả" 
                                size="small" 
                                [text]="approvalFilter() !== 'ALL'"
                                [severity]="approvalFilter() === 'ALL' ? 'primary' : 'secondary'"
                                (onClick)="setApprovalFilter('ALL')"
                            />
                            <p-button 
                                label="Chấm công" 
                                size="small" 
                                [text]="approvalFilter() !== 'TIMEKEEPING'"
                                [severity]="approvalFilter() === 'TIMEKEEPING' ? 'primary' : 'secondary'"
                                (onClick)="setApprovalFilter('TIMEKEEPING')"
                            />
                            <p-button 
                                label="Nghỉ phép" 
                                size="small" 
                                [text]="approvalFilter() !== 'LEAVE'"
                                [severity]="approvalFilter() === 'LEAVE' ? 'primary' : 'secondary'"
                                (onClick)="setApprovalFilter('LEAVE')"
                            />
                        </div>
                    </div>
                    <div class="flex-1 overflow-auto">
                        <p-table
                            [value]="pendingApprovals()"
                            [loading]="loading()"
                            [tableStyle]="{ 'min-width': '100%' }"
                            [styleClass]="'p-datatable-sm'"
                            [rows]="5"
                            [paginator]="pendingApprovals().length > 5"
                        >
                            <ng-template #header>
                                <tr>
                                    <th>Loại</th>
                                    <th>Nhân viên</th>
                                    <th>Nội dung</th>
                                    <th>Gửi lúc</th>
                                    <th>Trạng thái</th>
                                </tr>
                            </ng-template>
                            <ng-template #body let-row>
                                <tr>
                                    <td>
                                        <p-tag
                                            [value]="row.type === 'TIMEKEEPING' ? 'Chấm công' : 'Nghỉ phép'"
                                            [severity]="row.type === 'TIMEKEEPING' ? 'info' : 'warn'"
                                        ></p-tag>
                                    </td>
                                    <td>
                                        <div class="flex flex-col">
                                            <span class="font-medium">{{ row.employeeFullName }}</span>
                                            <small class="text-color-secondary">{{ row.employeeEmail || '-' }}</small>
                                        </div>
                                    </td>
                                    <td>{{ row.summary }}</td>
                                    <td>{{ formatDate(row.submittedAt) }}</td>
                                    <td>
                                        <p-tag [value]="row.status" [severity]="getStatusSeverity(row.status)"></p-tag>
                                    </td>
                                </tr>
                            </ng-template>
                            <ng-template #emptymessage>
                                <tr>
                                    <td colspan="5" class="text-center py-6 text-color-secondary">Không có yêu cầu nào</td>
                                </tr>
                            </ng-template>
                        </p-table>
                    </div>
                </div>

                <!-- Schedule Coverage -->
                <div class="card h-full flex flex-col max-h-[550px] overflow-hidden">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-xl font-semibold m-0">Phân bổ ca</h3>
                        <p-button icon="pi pi-sitemap" [text]="true" [rounded]="true"></p-button>
                    </div>
                    <div class="space-y-4 flex-1 overflow-auto" *ngIf="scheduleCoverage().length; else emptyCoverage">
                        <div *ngFor="let coverage of scheduleCoverage(); trackBy: trackByCoverage">
                            <div class="flex items-center justify-between mb-2">
                                <p class="font-semibold m-0">{{ coverage.department }}</p>
                                <span class="text-sm text-color-secondary">{{ coverage.coveragePercentage | number: '1.0-0' }}%</span>
                            </div>
                            <p-progressbar
                                [value]="coverage.coveragePercentage"
                                [showValue]="false"
                                [style]="{ height: '8px' }"
                                [styleClass]="coverage.coveragePercentage >= 90 ? 'surface-border' : 'bg-orange-100'"
                            ></p-progressbar>
                            <p class="text-xs text-color-secondary mt-1">
                                Thiếu {{ coverage.missingShifts }} ca cần bổ sung
                            </p>
                        </div>
                    </div>
                    <ng-template #emptyCoverage>
                        <p class="text-sm text-color-secondary m-0 flex-1 flex items-center">Chưa có dữ liệu phân bổ ca</p>
                    </ng-template>
                </div>

                <!-- Top Overtime Employees -->
                <div class="card h-full flex flex-col max-h-[550px] overflow-hidden">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-xl font-semibold m-0">Overtime nổi bật</h3>
                        <p-button icon="pi pi-users" [text]="true" [rounded]="true"></p-button>
                    </div>
                    <div class="space-y-3 flex-1 overflow-auto" *ngIf="topOvertimeEmployees().length; else emptyOvertime">
                        <div
                            class="flex items-center justify-between border border-surface-200 dark:border-surface-800 rounded-xl px-3 py-2"
                            *ngFor="let employee of topOvertimeEmployees(); trackBy: trackByOvertime"
                        >
                            <div class="flex items-center gap-3">
                                <p-avatar [label]="getAvatarInitial(employee.employeeName)" shape="circle" size="large"></p-avatar>
                                <div>
                                    <p class="font-semibold m-0">{{ employee.employeeName }}</p>
                                    <p class="text-xs text-color-secondary m-0">{{ employee.employeeEmail }}</p>
                                </div>
                            </div>
                            <div class="text-right">
                                <p class="text-xl font-bold m-0">{{ employee.overtimeHours | number: '1.1-1' }}h</p>
                                <p class="text-xs text-color-secondary m-0">{{ employee.totalShifts }} ca</p>
                            </div>
                        </div>
                    </div>
                    <ng-template #emptyOvertime>
                        <p class="text-sm text-color-secondary m-0 flex-1 flex items-center">Chưa có dữ liệu tăng ca</p>
                    </ng-template>
                </div>
            </div>
        </div>

        <ng-template #chartSkeleton>
            <p-skeleton height="320px" class="block"></p-skeleton>
        </ng-template>
    `,
    styles: [
        `
            :host ::ng-deep .p-progressbar {
                background: var(--surface-200);
            }
        `
    ]
})
export class AdminDashboardComponent implements OnInit {
    private dashboardApi = inject(AdminDashboardApiService);
    private datePipe = inject(DatePipe);
    private messageService = inject(MessageService);

    loading = signal<boolean>(false);
    summary = signal<AdminDashboardSummary | null>(null);
    timekeepingOverview = signal<TimekeepingOverviewItem[]>([]);
    overtimeTrend = signal<OvertimeTrendPoint[]>([]);
    pendingTimekeeping = signal<PendingApprovalItem[]>([]);
    pendingLeaves = signal<PendingApprovalItem[]>([]);
    upcomingHolidays = signal<HolidayHighlight[]>([]);
    scheduleCoverage = signal<ScheduleCoverageItem[]>([]);
    topOvertimeEmployees = signal<TopOvertimeEmployee[]>([]);

    doughnutOptions: any;
    private baseLineOptions: any;

    summaryCards: { label: string; value: string; icon: string; trend: number; trendLabel: string }[] = [];

    // Filter cho pending approvals
    approvalFilter = signal<'ALL' | 'TIMEKEEPING' | 'LEAVE'>('ALL');

    pendingApprovals = computed(() => {
        const filter = this.approvalFilter();
        const timekeeping = this.pendingTimekeeping();
        const leaves = this.pendingLeaves();

        if (filter === 'TIMEKEEPING') {
            return timekeeping;
        } else if (filter === 'LEAVE') {
            return leaves;
        } else {
            return [...timekeeping, ...leaves];
        }
    });

    ngOnInit(): void {
        this.initChartOptions();
        this.loadDashboard();
    }

    async loadDashboard(): Promise<void> {
        this.loading.set(true);
        try {
            const [
                summary,
                timekeeping,
                overtime,
                pendingTimekeeping,
                pendingLeaves,
                holidays,
                coverage,
                topOvertime
            ] = await Promise.all([
                firstValueFrom(this.dashboardApi.getSummary()),
                firstValueFrom(this.dashboardApi.getTimekeepingOverview('30d')),
                firstValueFrom(this.dashboardApi.getOvertimeTrend('30d')),
                firstValueFrom(this.dashboardApi.getPendingTimekeeping(5)),
                firstValueFrom(this.dashboardApi.getPendingLeave(5)),
                firstValueFrom(this.dashboardApi.getUpcomingHolidays(4)),
                firstValueFrom(this.dashboardApi.getScheduleCoverage('current-week')),
                firstValueFrom(this.dashboardApi.getTopOvertimeEmployees(5))
            ]);

            this.summary.set(summary);
            this.timekeepingOverview.set(timekeeping);
            this.overtimeTrend.set(overtime);
            this.pendingTimekeeping.set(pendingTimekeeping);
            this.pendingLeaves.set(pendingLeaves);
            this.upcomingHolidays.set(this.enrichHolidayCountdown(holidays));
            this.scheduleCoverage.set(coverage);
            this.topOvertimeEmployees.set(topOvertime);
            this.buildSummaryCards();
        } catch (error) {
            console.error('Failed to load dashboard', error);
            this.messageService.add({
                severity: 'warn',
                summary: 'Thông báo',
                detail: 'Không thể tải dữ liệu dashboard. Đang hiển thị dữ liệu minh họa.'
            });
            this.applyFallbackData();
        } finally {
            this.loading.set(false);
        }
    }

    private initChartOptions(): void {
        const documentStyle = getComputedStyle(document.documentElement);
        const textColor = documentStyle.getPropertyValue('--text-color');
        const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
        const surfaceBorder = documentStyle.getPropertyValue('--surface-border');

        this.doughnutOptions = {
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: textColor
                    }
                }
            }
        };

        this.baseLineOptions = {
            maintainAspectRatio: false,
            aspectRatio: 1.5,
            plugins: {
                legend: {
                    labels: {
                        color: textColor
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: textColorSecondary
                    },
                    grid: {
                        color: surfaceBorder
                    }
                },
                y: {
                    ticks: {
                        color: textColorSecondary
                    },
                    grid: {
                        color: surfaceBorder
                    }
                }
            }
        };
    }

    private buildLineOptions(maxValue: number): any {
        const base = this.baseLineOptions || {};
        const baseScales = base.scales || {};
        const baseYAxis = baseScales.y || {};
        const safeMax = maxValue > 0 ? maxValue * 1.2 : 1;

        return {
            ...base,
            scales: {
                ...baseScales,
                y: {
                    ...baseYAxis,
                    beginAtZero: true,
                    min: 0,
                    suggestedMax: safeMax
                }
            }
        };
    }

    private buildSummaryCards(): void {
        const summary = this.summary();
        if (!summary) {
            this.summaryCards = [];
            return;
        }

        const totalEmployees = summary.totalEmployees ?? summary.activeEmployees ?? 0;
        const activeEmployees = summary.activeEmployees ?? 0;
        const inactiveEmployees = summary.inactiveEmployees ?? Math.max(totalEmployees - activeEmployees, 0);
        const pendingTimekeeping = summary.pendingTimekeepingRecords ?? 0;
        const pendingLeave = summary.pendingLeaveRequests ?? 0;
        const pendingApprovals = summary.pendingApprovals ?? pendingTimekeeping + pendingLeave;
        const overtimeHours = summary.overtimeHoursThisMonth ?? summary.overtimeHoursThisWeek ?? 0;
        const todayAbsences = summary.todayAbsences ?? 0;
        const todayCheckIns = summary.todayCheckIns ?? 0;
        const totalDepartments = summary.totalDepartments ?? 0;

        this.summaryCards = [
            {
                label: 'Nhân sự đang hoạt động',
                value: `${activeEmployees.toLocaleString()} / ${totalEmployees.toLocaleString()}`,
                icon: 'pi pi-users',
                trend: inactiveEmployees,
                trendLabel: `${inactiveEmployees} nhân sự tạm nghỉ`
            },
            {
                label: 'Yêu cầu chờ duyệt',
                value: pendingApprovals.toLocaleString(),
                icon: 'pi pi-inbox',
                trend: pendingTimekeeping,
                trendLabel: `${pendingTimekeeping} chấm công • ${pendingLeave} nghỉ phép`
            },
            {
                label: 'Giờ tăng ca tháng này',
                value: overtimeHours.toFixed(1) + 'h',
                icon: 'pi pi-clock',
                trend: totalDepartments,
                trendLabel: totalDepartments ? `${totalDepartments} phòng ban` : 'Toàn công ty'
            },
            {
                label: 'Vắng mặt hôm nay',
                value: todayAbsences.toLocaleString(),
                icon: 'pi pi-user-minus',
                trend: todayCheckIns,
                trendLabel: `${todayCheckIns} đã check-in`
            }
        ];
    }

    private applyFallbackData(): void {
        const now = new Date();
        this.summary.set({
            totalEmployees: 250,
            activeEmployees: 232,
            inactiveEmployees: 18,
            totalDepartments: 6,
            pendingTimekeepingRecords: 5,
            pendingLeaveRequests: 3,
            overtimeHoursThisMonth: 420,
            todayCheckIns: 210,
            todayAbsences: 12
        });

        this.timekeepingOverview.set([
            { status: 'Confirmed', count: 320, percentage: 74 },
            { status: 'Pending', count: 68, percentage: 16 },
            { status: 'Error', count: 12, percentage: 3 },
            { status: 'Holiday', count: 32, percentage: 7 }
        ]);

        this.overtimeTrend.set(
            Array.from({ length: 14 }).map((_, idx) => {
                const date = new Date(now);
                date.setDate(date.getDate() - (13 - idx));
                return { date: date.toISOString(), hours: Math.random() * 10 + 2 };
            })
        );

        this.pendingTimekeeping.set([
            {
                id: 1,
                type: 'TIMEKEEPING',
                employeeFullName: 'Nguyễn Văn A',
                employeeEmail: 'a.nguyen@hrms.com',
                submittedAt: now.toISOString(),
                status: 'Pending',
                summary: 'Yêu cầu xác nhận tăng ca 04/05'
            }
        ]);

        this.pendingLeaves.set([
            {
                id: 2,
                type: 'LEAVE',
                employeeFullName: 'Trần Thị B',
                employeeEmail: 'b.tran@hrms.com',
                submittedAt: now.toISOString(),
                status: 'Pending',
                summary: 'Nghỉ phép cá nhân 08-09/05'
            }
        ]);

        this.upcomingHolidays.set(
            this.enrichHolidayCountdown([
            { holidayId: 1, holidayName: 'Giải phóng miền Nam', holidayDate: '2025-04-30', daysRemaining: 40 },
            { holidayId: 2, holidayName: 'Quốc tế Lao động', holidayDate: '2025-05-01', daysRemaining: 41 }
            ])
        );

        this.scheduleCoverage.set([
            { department: 'Vận hành', coveragePercentage: 92, missingShifts: 3 },
            { department: 'CSKH', coveragePercentage: 78, missingShifts: 5 }
        ]);

        this.topOvertimeEmployees.set([
            {
                employeeId: 1,
                employeeName: 'Nguyễn Văn A',
                employeeEmail: 'a.nguyen@hrms.com',
                overtimeHours: 32.5,
                totalShifts: 18
            },
            {
                employeeId: 2,
                employeeName: 'Lê Minh C',
                employeeEmail: 'c.le@hrms.com',
                overtimeHours: 28.1,
                totalShifts: 15
            }
        ]);

        this.buildSummaryCards();
    }

    timekeepingChartData = computed(() => {
        const data = this.timekeepingOverview();
        if (!data || !data.length) {
            return null;
        }
        const colors: Record<string, string> = {
            CONFIRMED: this.getColorToken('--green-500', '#22C55E'),
            APPROVED: this.getColorToken('--green-500', '#22C55E'),
            PENDING: this.getColorToken('--yellow-500', '#EAB308'),
            ERROR: this.getColorToken('--red-500', '#EF4444'),
            REJECTED: this.getColorToken('--red-500', '#EF4444'),
            HOLIDAY: this.getColorToken('--blue-500', '#3B82F6')
        };
        const defaultBg = this.getColorToken('--primary-500', '#6366F1');
        const defaultHover = this.getColorToken('--primary-400', '#818CF8');
        return {
            labels: data.map((item) => this.getStatusLabel(item.status)),
            datasets: [
                {
                    data: data.map((item) => item.count),
                    backgroundColor: data.map((item) => colors[this.normalizeStatus(item.status)] || defaultBg),
                    hoverBackgroundColor: data.map((item) => colors[this.normalizeStatus(item.status)] || defaultHover)
                }
            ]
        };
    });

    overtimeChartData = computed(() => {
        const data = this.overtimeTrend();
        if (!data || !data.length) {
            return null;
        }
        const documentStyle = getComputedStyle(document.documentElement);
        const values = data.map((item) => Number(item.hours) || 0);
        return {
            labels: data.map((item) => this.formatDate(item.date, 'MM/dd')),
            datasets: [
                {
                    label: 'Giờ OT',
                    data: values,
                    fill: false,
                    borderColor: documentStyle.getPropertyValue('--primary-color'),
                    pointBackgroundColor: documentStyle.getPropertyValue('--primary-color'),
                    pointBorderColor: documentStyle.getPropertyValue('--surface-0'),
                    tension: 0.4
                }
            ]
        };
    });

    overtimeChartOptions = computed(() => {
        const data = this.overtimeTrend();
        const maxValue = data && data.length ? Math.max(...data.map((item) => Number(item.hours) || 0)) : 0;
        return this.buildLineOptions(maxValue);
    });

    private enrichHolidayCountdown(holidays: HolidayHighlight[]): HolidayHighlight[] {
        if (!holidays || !holidays.length) {
            return [];
        }
        return holidays.map((holiday) => ({
            ...holiday,
            daysRemaining: holiday.daysRemaining ?? this.calculateDaysRemaining(holiday.holidayDate)
        }));
    }

    private calculateDaysRemaining(dateStr?: string | null): number | null {
        if (!dateStr) return null;
        const target = new Date(dateStr);
        if (isNaN(target.getTime())) return null;
        const today = new Date();
        const targetMidnight = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
        const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
        const diffDays = Math.round((targetMidnight - todayMidnight) / (1000 * 60 * 60 * 24));
        return diffDays;
    }

    getHolidayCountdown(holiday: HolidayHighlight): string {
        const days = holiday?.daysRemaining ?? this.calculateDaysRemaining(holiday?.holidayDate);
        if (days === null || days === undefined) {
            return 'Chưa xác định';
        }
        if (days > 1) {
            return `${days} ngày nữa`;
        }
        if (days === 1) {
            return 'Ngày mai';
        }
        if (days === 0) {
            return 'Hôm nay';
        }
        if (days === -1) {
            return 'Đã qua 1 ngày';
        }
        return 'Đã diễn ra';
    }

    getStatusSeverity(status: string): TagSeverity {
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

    getStatusLabel(status: string): string {
        switch (this.normalizeStatus(status)) {
            case 'CONFIRMED':
                return 'Hoàn tất';
            case 'PENDING':
                return 'Chờ xử lý';
            case 'ERROR':
                return 'Lỗi';
            case 'HOLIDAY':
                return 'Ngày lễ';
            case 'APPROVED':
                return 'Đã duyệt';
            case 'REJECTED':
                return 'Từ chối';
            default:
                return status;
        }
    }

    formatDate(date: string, format: string = 'dd/MM HH:mm'): string {
        return this.datePipe.transform(date, format) || '-';
    }

    getAvatarInitial(fullName: string): string {
        if (!fullName) return '?';
        const parts = fullName.trim().split(' ');
        if (parts.length === 1) {
            return parts[0].charAt(0).toUpperCase();
        }
        return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    }

    setApprovalFilter(filter: 'ALL' | 'TIMEKEEPING' | 'LEAVE'): void {
        this.approvalFilter.set(filter);
    }

    trackByHoliday(_index: number, item: HolidayHighlight): number | string {
        return item.holidayId;
    }

    trackByCoverage(_index: number, item: ScheduleCoverageItem): string {
        return item.department;
    }

    trackByOvertime(_index: number, item: TopOvertimeEmployee): number | string {
        return item.employeeId;
    }

    private normalizeStatus(status: string | null | undefined): string {
        return (status || '').toUpperCase();
    }

    private getColorToken(varName: string, fallback: string): string {
        const value = getComputedStyle(document.documentElement).getPropertyValue(varName);
        return value && value.trim().length ? value.trim() : fallback;
    }
}

