import { Routes } from '@angular/router';
import { ProfileComponent } from './components/profile/profile.component';
import { EmployeeManagementComponent } from './components/employee/employee-management.component';
import { TimekeepingComponent } from './components/timekeeping/timekeeping.component';
import { LeaveRequestComponent } from './components/leave-request/leave-request.component';
import { ScheduleComponent } from './components/schedule/schedule.component';
import { AdminLeaveRequestComponent } from './components/admin-leave-request/admin-leave-request.component';
import { AdminTimekeepingComponent } from './components/admin-timekeeping/admin-timekeeping.component';
import { AdminScheduleComponent } from './components/admin-schedule/admin-schedule.component';
import { AdminHolidayComponent } from './components/admin-holiday/admin-holiday.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';

export default [
    { path: 'profile', component: ProfileComponent },
    { path: 'employees', component: EmployeeManagementComponent },
    { path: 'timekeeping', component: TimekeepingComponent },
    { path: 'leave-requests', component: LeaveRequestComponent },
    { path: 'schedule', component: ScheduleComponent },
    { path: 'admin/dashboard', component: AdminDashboardComponent },
    { path: 'admin/leave-requests', component: AdminLeaveRequestComponent },
    { path: 'admin/timekeeping', component: AdminTimekeepingComponent },
    { path: 'admin/schedule', component: AdminScheduleComponent },
    { path: 'admin/holidays', component: AdminHolidayComponent },
    { path: '', redirectTo: 'profile', pathMatch: 'full' },
    { path: '**', redirectTo: 'profile' }
] as Routes;

