import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { RippleModule } from 'primeng/ripple';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { AppFloatingConfigurator } from '../../layout/component/app.floatingconfigurator';
import { AuthApiService } from './services/auth-api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [
        CommonModule,
        ButtonModule,
        CheckboxModule,
        InputTextModule,
        PasswordModule,
        FormsModule,
        RouterModule,
        RippleModule,
        ToastModule,
        ProgressSpinnerModule,
        AppFloatingConfigurator
    ],
    providers: [MessageService],
    template: `
        <app-floating-configurator />
        <p-toast />
        <div class="bg-surface-50 dark:bg-surface-950 flex items-center justify-center min-h-screen min-w-screen overflow-hidden">
            <div class="flex flex-col items-center justify-center">
                <div style="border-radius: 56px; padding: 0.3rem; background: linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)">
                    <div class="w-full bg-surface-0 dark:bg-surface-900 py-20 px-8 sm:px-20" style="border-radius: 53px">
                        <div class="text-center mb-8">
                            <div class="flex flex-col items-center justify-center mb-8">
                                <div class="flex items-center justify-center w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-primary-600 text-white shadow-xl mb-4 transform transition-transform hover:scale-105">
                                    <i class="pi pi-briefcase text-4xl"></i>
                                </div>
                                <div class="flex items-center gap-2 mb-2">
                                    <span class="text-surface-900 dark:text-surface-0 text-4xl font-bold">HRMS</span>
                                </div>
                                <div class="text-surface-600 dark:text-surface-400 text-lg font-medium mb-2">Hệ thống Quản lý chấm công</div>
                                <span class="text-surface-500 dark:text-surface-500 text-sm">Đăng nhập để tiếp tục</span>
                            </div>
                        </div>

                        <form (ngSubmit)="onSubmit()" #loginForm="ngForm">
                        <div>
                                <label for="username" class="block text-surface-900 dark:text-surface-0 text-xl font-medium mb-2">
                                    Username <span class="text-red-500">*</span>
                                </label>
                                <input
                                    pInputText
                                    id="username"
                                    type="text"
                                    name="username"
                                    placeholder="Username or Email"
                                    class="w-full md:w-120 mb-4"
                                    [(ngModel)]="username"
                                    required
                                    [disabled]="loading"
                                    [class.ng-invalid]="submitted && loginForm.controls['username'].invalid"
                                />
                                <small class="text-red-500 block mb-4" *ngIf="submitted && loginForm.controls['username'].invalid">
                                    Username is required
                                </small>

                                <label for="password1" class="block text-surface-900 dark:text-surface-0 font-medium text-xl mb-2">
                                    Password <span class="text-red-500">*</span>
                                </label>
                                <p-password
                                    id="password1"
                                    name="password"
                                    [(ngModel)]="password"
                                    placeholder="Password"
                                    [toggleMask]="true"
                                    styleClass="mb-4"
                                    [fluid]="true"
                                    [feedback]="false"
                                    [disabled]="loading"
                                    required
                                ></p-password>
                                <small class="text-red-500 block mb-4" *ngIf="submitted && loginForm.controls['password'].invalid">
                                    Password is required
                                </small>

                            <div class="flex items-center justify-between mt-2 mb-8 gap-8">
                                <div class="flex items-center">
                                        <p-checkbox [(ngModel)]="rememberMe" name="rememberMe" id="rememberme1" binary class="mr-2" [disabled]="loading"></p-checkbox>
                                        <label for="rememberme1" class="cursor-pointer">Remember me</label>
                                    </div>
                                    <span class="font-medium no-underline ml-2 text-right cursor-pointer text-primary" (click)="onForgotPassword()">
                                        Forgot password?
                                    </span>
                                </div>

                                <p-button
                                    type="submit"
                                    label="Sign In"
                                    styleClass="w-full"
                                    [loading]="loading"
                                    [disabled]="loading"
                                ></p-button>

                                <div *ngIf="errorMessage" class="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-red-600 dark:text-red-400">
                                    {{ errorMessage }}
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `
})
export class Login {
    private authApiService = inject(AuthApiService);
    private authService = inject(AuthService);
    private router = inject(Router);
    private messageService = inject(MessageService);

    username: string = '';
    password: string = '';
    rememberMe: boolean = false;
    loading: boolean = false;
    submitted: boolean = false;
    errorMessage: string = '';

    async onSubmit() {
        this.submitted = true;
        this.errorMessage = '';

        // Validation
        if (!this.username || !this.password) {
            this.errorMessage = 'Vui lòng nhập đầy đủ thông tin đăng nhập';
            return;
        }

        this.loading = true;

        try {
            const response = await this.authApiService.loginAsync({
                username: this.username,
                password: this.password,
                rememberMe: this.rememberMe
            });

            // Lưu token và thông tin user
            this.authService.setToken(response.token);
            if (response.refreshToken) {
                this.authService.setRefreshToken(response.refreshToken);
            }
            this.authService.setUser(response.user);

            // Hiển thị thông báo thành công
            this.messageService.add({
                severity: 'success',
                summary: 'Đăng nhập thành công',
                detail: `Chào mừng ${response.user.fullName || response.user.username}!`,
                life: 3000
            });

            // Redirect về trang chủ hoặc trang được chỉ định từ query params
            const queryParams = new URLSearchParams(window.location.search);
            const returnUrl = queryParams.get('returnUrl') || '/dashboard';
            
            // Nếu returnUrl là trang login hoặc auth, redirect về dashboard
            if (returnUrl.includes('/auth/login') || returnUrl.includes('/auth')) {
                await this.router.navigate(['/dashboard']);
            } else {
                await this.router.navigate([returnUrl]);
            }

        } catch (error: any) {
            this.errorMessage = error.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin đăng nhập.';
            this.messageService.add({
                severity: 'error',
                summary: 'Đăng nhập thất bại',
                detail: this.errorMessage,
                life: 5000
            });
        } finally {
            this.loading = false;
        }
    }

    onForgotPassword() {
        // TODO: Implement forgot password functionality
        this.messageService.add({
            severity: 'info',
            summary: 'Quên mật khẩu',
            detail: 'Tính năng này đang được phát triển',
            life: 3000
        });
    }
}
