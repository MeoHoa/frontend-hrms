import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from '../../../core/services/api.service';
import {
    AdminDashboardSummary,
    HolidayHighlight,
    OvertimeTrendApiResponse,
    OvertimeTrendPoint,
    PendingApprovalItem,
    ScheduleCoverageItem,
    TimekeepingOverviewApiResponse,
    TimekeepingOverviewItem,
    TopOvertimeEmployee
} from '../../../core/models/admin-dashboard.model';

interface RangeQuery {
    range?: string;
}

@Injectable({
    providedIn: 'root'
})
export class AdminDashboardApiService {
    private apiService = inject(ApiService);

    getSummary(params?: RangeQuery): Observable<AdminDashboardSummary> {
        return this.apiService.get<AdminDashboardSummary>('admin/dashboard/summary', params?.range ? { params } : undefined);
    }

    getTimekeepingOverview(range?: string): Observable<TimekeepingOverviewItem[]> {
        const options = range ? { params: { range } } : undefined;
        return this.apiService
            .get<TimekeepingOverviewItem[] | TimekeepingOverviewApiResponse>('admin/dashboard/timekeeping-overview', options)
            .pipe(map((response) => this.transformTimekeepingOverview(response)));
    }

    getOvertimeTrend(range?: string): Observable<OvertimeTrendPoint[]> {
        const options = range ? { params: { range } } : undefined;
        return this.apiService
            .get<OvertimeTrendPoint[] | OvertimeTrendApiResponse>('admin/dashboard/overtime-trend', options)
            .pipe(map((response) => this.transformOvertimeTrend(response)));
    }

    getPendingTimekeeping(limit = 5): Observable<PendingApprovalItem[]> {
        return this.apiService
            .get<PendingApprovalItem[]>('admin/dashboard/pending-timekeeping', { params: { limit } })
            .pipe(
                map((items) =>
                    items.map((item) => ({
                        ...item,
                        type: 'TIMEKEEPING' as const
                    }))
                )
            );
    }

    getPendingLeave(limit = 5): Observable<PendingApprovalItem[]> {
        return this.apiService
            .get<PendingApprovalItem[]>('admin/dashboard/pending-leave', { params: { limit } })
            .pipe(
                map((items) =>
                    items.map((item) => ({
                        ...item,
                        type: 'LEAVE' as const
                    }))
                )
            );
    }

    getUpcomingHolidays(limit = 5): Observable<HolidayHighlight[]> {
        return this.apiService.get<HolidayHighlight[]>('admin/dashboard/upcoming-holidays', { params: { limit } });
    }

    getScheduleCoverage(range?: string): Observable<ScheduleCoverageItem[]> {
        const options = range ? { params: { range } } : undefined;
        return this.apiService.get<ScheduleCoverageItem[]>('admin/dashboard/schedule-coverage', options);
    }

    getTopOvertimeEmployees(limit = 5): Observable<TopOvertimeEmployee[]> {
        return this.apiService.get<TopOvertimeEmployee[]>('admin/dashboard/top-overtime-employees', { params: { limit } });
    }

    private transformTimekeepingOverview(
        response: TimekeepingOverviewItem[] | TimekeepingOverviewApiResponse | null | undefined
    ): TimekeepingOverviewItem[] {
        if (!response) return this.buildDefaultOverview();
        if (Array.isArray(response)) {
            return response.length ? response : this.buildDefaultOverview();
        }
        const totalPending = response.totalPending ?? 0;
        const totalConfirmed = response.totalConfirmed ?? 0;
        const totalError = response.totalError ?? 0;
        const totalRecords = totalPending + totalConfirmed + totalError;
        const toPercentage = (value: number) => (totalRecords > 0 ? (value / totalRecords) * 100 : 0);
        return [
            { status: 'Confirmed', count: totalConfirmed, percentage: toPercentage(totalConfirmed) },
            { status: 'Pending', count: totalPending, percentage: toPercentage(totalPending) },
            { status: 'Error', count: totalError, percentage: toPercentage(totalError) }
        ];
    }

    private buildDefaultOverview(): TimekeepingOverviewItem[] {
        return [
            { status: 'Confirmed', count: 0, percentage: 0 },
            { status: 'Pending', count: 0, percentage: 0 },
            { status: 'Error', count: 0, percentage: 0 }
        ];
    }

    private transformOvertimeTrend(response: OvertimeTrendPoint[] | OvertimeTrendApiResponse | null | undefined): OvertimeTrendPoint[] {
        if (!response) return [];
        if (Array.isArray(response)) return response;
        const points = response.points ?? [];
        return points.map((point) => ({
            date: point.date,
            hours: point.overtimeHours ?? (point as any).hours ?? 0
        }));
    }
}

