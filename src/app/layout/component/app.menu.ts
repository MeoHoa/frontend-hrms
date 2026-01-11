import { Component, OnInit, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';
import { AuthService } from '../../core/services/auth.service';
import { UserInfo } from '../../core/models/auth.model';

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `<ul class="layout-menu">
        <ng-container *ngFor="let item of model(); let i = index">
            <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
            <li *ngIf="item.separator" class="menu-separator"></li>
        </ng-container>
    </ul> `
})
export class AppMenu implements OnInit {
    private authService = inject(AuthService);

    // Signal để lưu menu items
    model = signal<MenuItem[]>([]);

    constructor() {
        // Theo dõi thay đổi của currentUser và cập nhật menu
        effect(() => {
            const user = this.authService.currentUser() as UserInfo | null;
            this.updateMenu(user);
        });
    }

    ngOnInit() {
        // Khởi tạo menu lần đầu
        const user = this.authService.getUser() as UserInfo | null;
        this.updateMenu(user);
    }

    /**
     * Cập nhật menu dựa trên thông tin user
     */
    private updateMenu(user: UserInfo | null): void {
        // Sử dụng role (số ít) nếu có, nếu không thì fallback về roles (số nhiều) để tương thích ngược
        const userRole = user?.role || (user?.roles && user.roles.length > 0 ? user.roles[0] : '');
        const isAdmin = this.hasRole(userRole, ['ADMIN', 'ROLE_ADMIN', 'Admin']);
        const isManager = this.hasRole(userRole, ['MANAGER', 'ROLE_MANAGER', 'Manager']);
        const isAdminOrManager = isAdmin || isManager;

        this.model.set(this.buildMenu(isAdmin, isAdminOrManager));
    }

    /**
     * Kiểm tra user có role cụ thể không
     */
    private hasRole(role: string | null | undefined, allowedRoles: string[]): boolean {
        if (!role) return false;
        const roleUpper = role.toUpperCase();
        return allowedRoles.some(allowed => 
            roleUpper === allowed.toUpperCase() || 
            roleUpper.includes(allowed.toUpperCase())
        );
    }

    /**
     * Xây dựng menu dựa trên quyền của user
     */
    private buildMenu(isAdmin: boolean, isAdminOrManager: boolean): MenuItem[] {
        const menu: MenuItem[] = [
            {
                label: 'Trang chủ',
                items: [
                    { 
                        label: 'Dashboard', 
                        icon: 'pi pi-fw pi-home', 
                        routerLink: ['/'] 
                    }
                ]
            },
            {
                label: 'HRMS',
                icon: 'pi pi-fw pi-users',
                items: [
                    // Menu cho tất cả nhân viên
                    {
                        label: 'Chấm công',
                        icon: 'pi pi-fw pi-clock',
                        routerLink: ['/hrms/timekeeping']
                            },
                            {
                        label: 'Nghỉ phép',
                        icon: 'pi pi-fw pi-calendar-minus',
                        routerLink: ['/hrms/leave-requests']
                            },
                            {
                        label: 'Lịch làm việc',
                        icon: 'pi pi-fw pi-calendar',
                        routerLink: ['/hrms/schedule']
                    },
                    // Menu admin - chỉ hiển thị cho admin/manager
                    ...(isAdminOrManager ? [
                        {
                            separator: true
                        },
                        {
                            label: 'Duyệt đơn nghỉ phép',
                            icon: 'pi pi-fw pi-check-circle',
                            routerLink: ['/hrms/admin/leave-requests']
                        },
                    {
                            label: 'Duyệt chấm công',
                            icon: 'pi pi-fw pi-clock',
                            routerLink: ['/hrms/admin/timekeeping']
                        },
                        {
                            label: 'Quản lý lịch làm việc',
                            icon: 'pi pi-fw pi-calendar-plus',
                            routerLink: ['/hrms/admin/schedule']
                            },
                            {
                                label: 'Quản lý nhân viên',
                                icon: 'pi pi-fw pi-id-card',
                                routerLink: ['/hrms/employees']
                        },
                        {
                                label: 'Nghỉ lễ',
                                icon: 'pi pi-fw pi-calendar-times',
                                routerLink: ['/hrms/admin/holidays']
                        }
                    ] : []),
                    
                ]
            }
        ];

        return menu;
    }
}
