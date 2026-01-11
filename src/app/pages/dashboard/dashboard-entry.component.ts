import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { AdminDashboardComponent } from '../hrms/components/admin-dashboard/admin-dashboard.component';
import { EmployeeDashboardComponent } from '../hrms/components/employee-dashboard/employee-dashboard.component';
import { UserInfo } from '../../core/models/auth.model';

@Component({
    selector: 'app-dashboard-entry',
    standalone: true,
    imports: [CommonModule, AdminDashboardComponent, EmployeeDashboardComponent],
    template: `
        <ng-container *ngIf="isAdmin(); else employeeDashboard">
            <app-admin-dashboard />
        </ng-container>

        <ng-template #employeeDashboard>
            <app-employee-dashboard />
        </ng-template>
    `
})
export class DashboardEntryComponent {
    private authService = inject(AuthService);

    private getRole(user: UserInfo | null | undefined): string {
        return user?.role || (user?.roles && user.roles.length > 0 ? user.roles[0] : '') || '';
    }

    isAdmin = computed(() => {
        const user = this.authService.currentUser() as UserInfo | null;
        const role = this.getRole(user).toUpperCase();
        return role.includes('ADMIN');
    });
}

