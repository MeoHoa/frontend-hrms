export interface AdminDashboardSummary {
    totalEmployees: number;
    activeEmployees: number;
    inactiveEmployees?: number;
    totalDepartments?: number;
    pendingTimekeepingRecords?: number;
    pendingLeaveRequests?: number;
    overtimeHoursThisMonth?: number;
    overtimeHoursThisWeek?: number;
    newHiresThisMonth?: number;
    resignationsThisMonth?: number;
    complianceRate?: number;
    todayCheckIns?: number;
    todayAbsences?: number;
    pendingApprovals?: number;
}

export interface TimekeepingOverviewItem {
    status: string;
    count: number;
    percentage: number;
}

export interface TimekeepingOverviewApiResponse {
    rangeStart: string;
    rangeEnd: string;
    totalPending: number;
    totalConfirmed: number;
    totalError: number;
    dailyBreakdown: TimekeepingDailyBreakdown[];
}

export interface TimekeepingDailyBreakdown {
    date: string;
    pending: number;
    confirmed: number;
    error: number;
}

export interface OvertimeTrendPoint {
    date: string;
    hours: number;
}

export interface OvertimeTrendApiResponse {
    rangeStart: string;
    rangeEnd: string;
    departmentId?: number | null;
    departmentName?: string | null;
    totalOvertimeHours: number;
    points: OvertimeTrendApiPoint[];
}

export interface OvertimeTrendApiPoint {
    date: string;
    overtimeHours: number;
}

export interface PendingApprovalItem {
    id: number | string;
    type: 'TIMEKEEPING' | 'LEAVE';
    employeeFullName: string;
    employeeEmail?: string | null;
    submittedAt: string;
    status: string;
    summary: string;
}

export interface LeaveOverview {
    totalRequests: number;
    pending: number;
    approved: number;
    rejected: number;
    topReasons?: { label: string; value: number }[];
}

export interface HolidayHighlight {
    holidayId: number | string;
    holidayName: string;
    holidayDate: string;
    daysRemaining?: number | null;
}

export interface ScheduleCoverageItem {
    department: string;
    coveragePercentage: number;
    missingShifts: number;
}

export interface TopOvertimeEmployee {
    employeeId: number | string;
    employeeName: string;
    employeeEmail: string;
    avatarUrl?: string | null;
    overtimeHours: number;
    totalShifts: number;
}

