import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { DashboardEntryComponent } from './app/pages/dashboard/dashboard-entry.component';
import { Documentation } from './app/pages/documentation/documentation';
import { Landing } from './app/pages/landing/landing';
import { Notfound } from './app/pages/notfound/notfound';
import { authGuard, guestGuard } from './app/core/guards/auth.guard';

export const appRoutes: Routes = [
    {
        path: '',
        component: AppLayout,
        canActivate: [authGuard], // Bảo vệ toàn bộ layout với auth guard
        children: [
            { path: '', component: DashboardEntryComponent },
            { path: 'dashboard', component: DashboardEntryComponent },
            { path: 'uikit', loadChildren: () => import('./app/pages/uikit/uikit.routes') },
            { path: 'documentation', component: Documentation },
            { path: 'pages', loadChildren: () => import('./app/pages/pages.routes') },
            { path: 'hrms', loadChildren: () => import('./app/pages/hrms/hrms.routes') }
        ]
    },
    { path: 'landing', component: Landing },
    { path: 'notfound', component: Notfound },
    {
        path: 'auth',
        loadChildren: () => import('./app/pages/auth/auth.routes'),
        canActivate: [guestGuard] // Chỉ cho phép truy cập nếu chưa đăng nhập
    },
    { path: '**', redirectTo: '/notfound' }
];
