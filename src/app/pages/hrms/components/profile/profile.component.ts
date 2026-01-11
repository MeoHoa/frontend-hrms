import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { RadioButtonModule } from 'primeng/radiobutton';
import { DatePickerModule } from 'primeng/datepicker';
import { FileUploadModule } from 'primeng/fileupload';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { MessageService } from 'primeng/api';
import { FluidModule } from 'primeng/fluid';
import { TabsModule } from 'primeng/tabs';
import { PasswordModule } from 'primeng/password';
import { ProfileApiService } from '../../services/profile-api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { UserInfo, ChangePasswordRequest } from '../../../../core/models/auth.model';
import { Employee } from '../../../../core/models/employee.model';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        InputTextModule,
        TextareaModule,
        SelectModule,
        RadioButtonModule,
        DatePickerModule,
        FileUploadModule,
        ToastModule,
        CardModule,
        DividerModule,
        FluidModule,
        TabsModule,
        PasswordModule
    ],
    providers: [MessageService],
    template: `
        <p-toast />
        <div class="card">
            <h2 class="text-2xl font-bold mb-6">Quản lý thông tin cá nhân</h2>

            <p-tabs [value]="0">
                <p-tablist>
                    <p-tab [value]="0">Thông tin tài khoản</p-tab>
                    <p-tab [value]="1">Đổi mật khẩu</p-tab>
                    <p-tab [value]="2">Thông tin cá nhân</p-tab>
                </p-tablist>
                <p-tabpanels>
                    <p-tabpanel [value]="0">
                    <p-fluid>
                        <div class="card flex flex-col gap-6">
                            <div class="flex items-center gap-6 mb-4">
                                <div class="flex flex-col items-center">
                                    <div class="w-32 h-32 rounded-full bg-surface-200 dark:bg-surface-700 flex items-center justify-center mb-4 overflow-hidden border-2 border-surface-300 dark:border-surface-600">
                                        <img 
                                            [src]="avatarPreview() || getAvatarUrl() || 'https://via.placeholder.com/128'" 
                                            [alt]="profile().fullName || profile().username"
                                            class="w-full h-full object-cover"
                                            *ngIf="avatarPreview() || getAvatarUrl()"
                                        />
                                        <i class="pi pi-user text-6xl text-surface-500" *ngIf="!avatarPreview() && !getAvatarUrl()"></i>
                                    </div>
                                    <input 
                                        type="file" 
                                        #fileInput 
                                        accept="image/jpeg,image/jpg,image/png,image/webp" 
                                        (change)="onAvatarSelected($event)"
                                        class="hidden"
                                        id="avatarInput"
                                    />
                                    <div class="flex flex-col gap-2 items-center">
                                        <p-button 
                                            label="Chọn ảnh" 
                                            icon="pi pi-upload" 
                                            size="small" 
                                            outlined
                                            (onClick)="fileInput.click()"
                                            [disabled]="uploadingAvatar"
                                        />
                                        <p-button 
                                            label="Tải lên" 
                                            icon="pi pi-check" 
                                            size="small" 
                                            (onClick)="uploadAvatarFile()"
                                            [loading]="uploadingAvatar"
                                            [disabled]="!avatarPreview() || uploadingAvatar"
                                            *ngIf="avatarPreview()"
                                        />
                                        <p-button 
                                            label="Hủy" 
                                            icon="pi pi-times" 
                                            size="small" 
                                            severity="secondary"
                                            [text]="true"
                                            (onClick)="cancelAvatarPreview()"
                                            [disabled]="uploadingAvatar"
                                            *ngIf="avatarPreview()"
                                        />
                                    </div>
                                    <small class="text-xs text-color-secondary text-center mt-1">
                                        Chấp nhận: JPG, PNG, WEBP (tối đa 5MB)
                                    </small>
                                </div>
                            </div>

                            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div class="flex flex-col gap-2">
                                    <label for="username">Tên đăng nhập <span class="text-red-500">*</span></label>
                                    <input 
                                        pInputText 
                                        id="username" 
                                        [value]="profile().username" 
                                        [disabled]="true"
                                        fluid
                                    />
                                    <small class="text-muted-color">Tên đăng nhập không thể thay đổi</small>
                                </div>

                                <div class="flex flex-col gap-2">
                                    <label for="email">Email</label>
                                    <input 
                                        pInputText 
                                        id="email" 
                                        type="email"
                                        [value]="profile().email || ''" 
                                        [disabled]="true"
                                        fluid
                                    />
                                    <small class="text-muted-color">Email được lấy từ thông tin tài khoản</small>
                                </div>

                                <div class="flex flex-col gap-2">
                                    <label for="fullName">Họ và tên</label>
                                    <input 
                                        pInputText 
                                        id="fullName" 
                                        [value]="getDisplayFullName()" 
                                        [disabled]="true"
                                        fluid
                                    />
                                    <small class="text-muted-color">Thông tin từ tài khoản đăng nhập</small>
                                </div>

                                <div class="flex flex-col gap-2">
                                    <label for="role">Vai trò</label>
                                    <input 
                                        pInputText 
                                        id="role" 
                                        [value]="getRoleDisplay(profile())" 
                                        [disabled]="true"
                                        fluid
                                    />
                                </div>
                            </div>

                            <div class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded p-4">
                                <p class="text-sm text-blue-800 dark:text-blue-200 mb-2">
                                    <i class="pi pi-info-circle mr-2"></i>
                                    <strong>Lưu ý:</strong>
                                </p>
                                <p class="text-sm text-blue-700 dark:text-blue-300">
                                    Thông tin tài khoản được lấy từ hệ thống. Để thay đổi thông tin cá nhân, vui lòng sử dụng tab "Thông tin cá nhân".
                                </p>
                            </div>
                        </div>
                    </p-fluid>
                    </p-tabpanel>

                    <p-tabpanel [value]="1">
                    <p-fluid>
                        <div class="card flex flex-col gap-6">
                            <div class="flex flex-col gap-2">
                                <label for="currentPassword">Mật khẩu hiện tại <span class="text-red-500">*</span></label>
                                <p-password 
                                    id="currentPassword"
                                    [(ngModel)]="passwordForm.currentPassword"
                                    [toggleMask]="true"
                                    [feedback]="false"
                                    placeholder="Nhập mật khẩu hiện tại"
                                    fluid
                                />
                            </div>

                            <div class="flex flex-col gap-2">
                                <label for="newPassword">Mật khẩu mới <span class="text-red-500">*</span></label>
                                <p-password 
                                    id="newPassword"
                                    [(ngModel)]="passwordForm.newPassword"
                                    [toggleMask]="true"
                                    [feedback]="true"
                                    placeholder="Nhập mật khẩu mới"
                                    fluid
                                />
                            </div>

                            <div class="flex flex-col gap-2">
                                <label for="confirmPassword">Xác nhận mật khẩu <span class="text-red-500">*</span></label>
                                <p-password 
                                    id="confirmPassword"
                                    [(ngModel)]="passwordForm.confirmPassword"
                                    [toggleMask]="true"
                                    [feedback]="false"
                                    placeholder="Nhập lại mật khẩu mới"
                                    fluid
                                />
                                <small class="text-red-500" *ngIf="passwordForm.newPassword && passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword">
                                    Mật khẩu xác nhận không khớp
                                </small>
                            </div>

                            <div class="flex justify-end gap-3 mt-4">
                                <p-button 
                                    label="Hủy" 
                                    severity="secondary" 
                                    outlined
                                    (onClick)="resetPasswordForm()"
                                />
                                <p-button 
                                    label="Đổi mật khẩu" 
                                    icon="pi pi-key" 
                                    (onClick)="changePassword()"
                                    [loading]="changingPassword"
                                    [disabled]="!isPasswordFormValid()"
                                />
                            </div>
                        </div>
                    </p-fluid>
                    </p-tabpanel>

                    <p-tabpanel [value]="2">
                    <p-fluid>
                        <div class="card flex flex-col gap-6">
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div class="flex flex-col gap-2">
                                    <label for="employeeId">Mã nhân viên</label>
                                    <input 
                                        pInputText 
                                        id="employeeId" 
                                        [value]="personalInfo().employeeId || '-'" 
                                        [disabled]="true"
                                        fluid
                                    />
                                </div>

                                <div class="flex flex-col gap-2">
                                    <label for="fullName">Họ và tên <span class="text-red-500">*</span></label>
                                    <input 
                                        pInputText 
                                        id="fullName" 
                                        [(ngModel)]="personalInfo().fullName" 
                                        fluid
                                    />
                                </div>

                                <div class="flex flex-col gap-2">
                                    <label for="email">Email</label>
                                    <input 
                                        pInputText 
                                        id="email" 
                                        type="email"
                                        [(ngModel)]="personalInfo().email" 
                                        fluid
                                    />
                                </div>

                                <div class="flex flex-col gap-2">
                                    <label for="phone">Số điện thoại</label>
                                    <input 
                                        pInputText 
                                        id="phone" 
                                        [(ngModel)]="personalInfo().phone" 
                                        fluid
                                    />
                                </div>

                                <div class="flex flex-col gap-2">
                                    <label for="dateOfBirth">Ngày sinh</label>
                                    <p-datepicker 
                                        id="dateOfBirth"
                                        [(ngModel)]="personalInfo().dateOfBirth"
                                        [showIcon]="true"
                                        fluid
                                    />
                                </div>

                                <div class="flex flex-col gap-2">
                                    <label class="block font-bold mb-2">Giới tính</label>
                                    <div class="flex gap-4">
                                        <div class="flex items-center gap-2">
                                            <p-radiobutton 
                                                id="gender1" 
                                                name="gender" 
                                                value="Male" 
                                                [(ngModel)]="personalInfo().gender" 
                                            />
                                            <label for="gender1">Nam</label>
                                        </div>
                                        <div class="flex items-center gap-2">
                                            <p-radiobutton 
                                                id="gender2" 
                                                name="gender" 
                                                value="Female" 
                                                [(ngModel)]="personalInfo().gender" 
                                            />
                                            <label for="gender2">Nữ</label>
                                        </div>
                                        <div class="flex items-center gap-2">
                                            <p-radiobutton 
                                                id="gender3" 
                                                name="gender" 
                                                value="Other" 
                                                [(ngModel)]="personalInfo().gender" 
                                            />
                                            <label for="gender3">Khác</label>
                                        </div>
                                    </div>
                                </div>

                                <div class="flex flex-col gap-2">
                                    <label for="position">Chức vụ</label>
                                    <input 
                                        pInputText 
                                        id="position" 
                                        [value]="personalInfo().position || '-'" 
                                        [disabled]="true"
                                        fluid
                                    />
                                </div>

                                <div class="flex flex-col gap-2">
                                    <label for="department">Phòng ban</label>
                                    <input 
                                        pInputText 
                                        id="department" 
                                        [value]="personalInfo().departmentName || '-'" 
                                        [disabled]="true"
                                        fluid
                                    />
                                </div>

                                <div class="flex flex-col gap-2">
                                    <label for="hireDate">Ngày vào làm</label>
                                    <p-datepicker 
                                        id="hireDate"
                                        [(ngModel)]="personalInfo().hireDate"
                                        [disabled]="true"
                                        [showIcon]="true"
                                        fluid
                                    />
                                </div>

                                <div class="flex flex-col gap-2 md:col-span-2">
                                    <label for="address">Địa chỉ</label>
                                    <textarea 
                                        pTextarea 
                                        id="address" 
                                        [(ngModel)]="personalInfo().address" 
                                        rows="3"
                                        fluid
                                    ></textarea>
                                </div>

                                <div class="flex flex-col gap-2">
                                    <label for="emergencyContact">Người liên hệ khẩn cấp</label>
                                    <input 
                                        pInputText 
                                        id="emergencyContact" 
                                        [(ngModel)]="personalInfo().emergencyContact" 
                                        fluid
                                    />
                                </div>

                                <div class="flex flex-col gap-2">
                                    <label for="emergencyPhone">Số điện thoại liên hệ khẩn cấp</label>
                                    <input 
                                        pInputText 
                                        id="emergencyPhone" 
                                        [(ngModel)]="personalInfo().emergencyPhone" 
                                        fluid
                                    />
                                </div>

                                <div class="flex flex-col gap-2 md:col-span-2">
                                    <label for="notes">Ghi chú</label>
                                    <textarea 
                                        pTextarea 
                                        id="notes" 
                                        [(ngModel)]="personalInfo().notes" 
                                        rows="3"
                                        fluid
                                    ></textarea>
                                </div>
                            </div>

                            <div class="flex justify-end gap-3 mt-4">
                                <p-button 
                                    label="Hủy" 
                                    severity="secondary" 
                                    outlined
                                    (onClick)="loadPersonalInfo()"
                                />
                                <p-button 
                                    label="Lưu thay đổi" 
                                    icon="pi pi-check" 
                                    (onClick)="savePersonalInfo()"
                                    [loading]="savingPersonalInfo"
                                />
                            </div>
                        </div>
                    </p-fluid>
                    </p-tabpanel>
                </p-tabpanels>
            </p-tabs>
        </div>
    `
})
export class ProfileComponent implements OnInit {
    private profileApiService = inject(ProfileApiService);
    private authService = inject(AuthService);
    private messageService = inject(MessageService);

    profile = signal<UserInfo>({} as UserInfo);
    personalInfo = signal<Employee>({} as Employee);
    
    savingProfile = false;
    changingPassword = false;
    savingPersonalInfo = false;
    uploadingAvatar = false;
    avatarPreview = signal<string | null>(null);

    passwordForm: ChangePasswordRequest = {
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    };

    async ngOnInit() {
        this.loadProfile(); // Load từ local storage
        await this.loadPersonalInfo(); // Load từ API
    }

    loadProfile() {
        // Lấy thông tin từ local storage
        const userFromStorage = this.authService.getUser();
        if (userFromStorage) {
            this.profile.set(userFromStorage);
        }
    }

    async loadPersonalInfo() {
        try {
            const personalData = await this.profileApiService.getMyEmployeeInfoAsync();
            if (personalData) {
                // Parse date strings thành Date objects
                const parsedData = {
                    ...personalData,
                    dateOfBirth: this.parseDate(personalData.dateOfBirth),
                    hireDate: this.parseDate(personalData.hireDate)
                };
                this.personalInfo.set(parsedData);
            }
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải thông tin cá nhân',
                life: 5000
            });
        }
    }

    async saveProfile() {
        // Thông tin tài khoản chỉ đọc từ local storage, không cập nhật
        this.messageService.add({
            severity: 'info',
            summary: 'Thông báo',
            detail: 'Thông tin tài khoản được quản lý bởi hệ thống',
            life: 3000
        });
    }

    async changePassword() {
        if (!this.isPasswordFormValid()) {
            return;
        }

        this.changingPassword = true;
        try {
            await this.profileApiService.changePasswordAsync({
                oldPassword: this.passwordForm.currentPassword,
                newPassword: this.passwordForm.newPassword
            });

            this.messageService.add({
                severity: 'success',
                summary: 'Thành công',
                detail: 'Đổi mật khẩu thành công',
                life: 3000
            });

            this.resetPasswordForm();
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể đổi mật khẩu',
                life: 5000
            });
        } finally {
            this.changingPassword = false;
        }
    }

    async savePersonalInfo() {
        if (!this.personalInfo().fullName) {
            this.messageService.add({
                severity: 'warn',
                summary: 'Cảnh báo',
                detail: 'Vui lòng nhập họ và tên',
                life: 3000
            });
            return;
        }

        this.savingPersonalInfo = true;
        try {
            // Chỉ gửi các trường được phép cập nhật
            const dataToSave = {
                fullName: this.personalInfo().fullName || '',
                dateOfBirth: this.formatDateForApi(this.personalInfo().dateOfBirth) || '',
                gender: this.personalInfo().gender || '',
                address: this.personalInfo().address || '',
                phone: this.personalInfo().phone || '',
                emergencyContact: this.personalInfo().emergencyContact || '',
                emergencyPhone: this.personalInfo().emergencyPhone || '',
                notes: this.personalInfo().notes || ''
            };
            
            const updated = await this.profileApiService.updateMyEmployeeInfoAsync(dataToSave);
            
            // Parse lại dates sau khi lưu và giữ nguyên các trường khác
            const parsedData = {
                ...this.personalInfo(), // Giữ nguyên dữ liệu hiện tại
                ...updated, // Cập nhật với dữ liệu mới từ API
                dateOfBirth: this.parseDate(updated.dateOfBirth),
                hireDate: this.parseDate(this.personalInfo().hireDate) // Giữ nguyên hireDate từ dữ liệu gốc
            };
            this.personalInfo.set(parsedData);

            this.messageService.add({
                severity: 'success',
                summary: 'Thành công',
                detail: 'Cập nhật thông tin cá nhân thành công',
                life: 3000
            });
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể cập nhật thông tin cá nhân',
                life: 5000
            });
        } finally {
            this.savingPersonalInfo = false;
        }
    }

    selectedAvatarFile: File | null = null;

    onAvatarSelected(event: any) {
        const file = event.target.files[0];
        if (!file) {
            this.cancelAvatarPreview();
            return;
        }

        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: 'Chỉ chấp nhận file ảnh định dạng JPG, PNG hoặc WEBP',
                life: 5000
            });
            event.target.value = '';
            return;
        }

        // Validate file size (max 5MB)
        const maxSize = 5 * 1024 * 1024; // 5MB in bytes
        if (file.size > maxSize) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: 'Kích thước file không được vượt quá 5MB',
                life: 5000
            });
            event.target.value = '';
            return;
        }

        // Store file and create preview
        this.selectedAvatarFile = file;
        const reader = new FileReader();
        reader.onload = (e: any) => {
            this.avatarPreview.set(e.target.result as string);
        };
        reader.readAsDataURL(file);
    }

    async uploadAvatarFile() {
        const preview = this.avatarPreview();
        if (!preview || !this.selectedAvatarFile) {
            this.messageService.add({
                severity: 'warn',
                summary: 'Cảnh báo',
                detail: 'Vui lòng chọn ảnh trước',
                life: 3000
            });
            return;
        }

        // Extract base64 string (remove data:image/... prefix if exists)
        let base64String = preview;
        if (base64String.includes(',')) {
            base64String = base64String.split(',')[1];
        }

        this.uploadingAvatar = true;
        try {
            const result = await this.profileApiService.uploadAvatarAsync(base64String);
            
            // Cập nhật cả avatar URL và avatarBase64 nếu có
            this.profile.update(p => ({
                ...p,
                avatar: result.avatar,
                avatarBase64: result.avatarBase64 || base64String
            }));
            this.authService.setUser(this.profile());

            // Clear preview và selected file
            this.avatarPreview.set(null);
            this.selectedAvatarFile = null;

            this.messageService.add({
                severity: 'success',
                summary: 'Thành công',
                detail: 'Cập nhật ảnh đại diện thành công',
                life: 3000
            });
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể upload ảnh đại diện',
                life: 5000
            });
        } finally {
            this.uploadingAvatar = false;
        }
    }

    cancelAvatarPreview() {
        this.avatarPreview.set(null);
        this.selectedAvatarFile = null;
        // Reset file input
        const fileInput = document.getElementById('avatarInput') as HTMLInputElement;
        if (fileInput) {
            fileInput.value = '';
        }
    }

    resetPasswordForm() {
        this.passwordForm = {
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
        };
    }

    isPasswordFormValid(): boolean {
        return !!(
            this.passwordForm.currentPassword &&
            this.passwordForm.newPassword &&
            this.passwordForm.confirmPassword &&
            this.passwordForm.newPassword === this.passwordForm.confirmPassword &&
            this.passwordForm.newPassword.length >= 6
        );
    }

    /**
     * Parse date string hoặc Date object sang Date object
     */
    private parseDate(date: string | Date | null | undefined): Date | null {
        if (!date) return null;
        if (date instanceof Date) return date;
        if (typeof date === 'string') {
            const parsed = new Date(date);
            return isNaN(parsed.getTime()) ? null : parsed;
        }
        return null;
    }

    /**
     * Format Date object thành string YYYY-MM-DD cho API
     */
    private formatDateForApi(date: Date | string | null | undefined): string | undefined {
        if (!date) return undefined;
        if (date instanceof Date) {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        }
        if (typeof date === 'string') {
            return date;
        }
        return undefined;
    }

    getDisplayFullName(): string {
        return (
            this.profile().fullName ||
            this.personalInfo().fullName ||
            this.profile().username ||
            '-'
        );
    }

    getRoleDisplay(user?: UserInfo | null): string {
        if (!user) return '-';
        const role = user.role || (user.roles && user.roles.length ? user.roles[0] : '');
        if (!role) return '-';
        return this.formatRole(role);
    }

    private formatRole(role: string): string {
        const normalized = role.replace(/^role_/i, '').toUpperCase();
        switch (normalized) {
            case 'ADMIN':
                return 'Quản trị viên';
            case 'MANAGER':
                return 'Quản lý';
            case 'EMPLOYEE':
                return 'Nhân viên';
            default:
                return role;
        }
    }

    /**
     * Lấy URL avatar từ avatarBase64 hoặc avatar URL
     */
    getAvatarUrl(): string | null {
        const profileData = this.profile();
        if (!profileData) return null;

        // Ưu tiên avatarBase64 (nếu có)
        if (profileData.avatarBase64) {
            // Nếu đã có prefix data:image, trả về trực tiếp
            if (profileData.avatarBase64.startsWith('data:image')) {
                return profileData.avatarBase64;
            }
            // Nếu chỉ là base64 string, thêm prefix
            return `data:image/jpeg;base64,${profileData.avatarBase64}`;
        }

        // Fallback về avatar URL nếu có
        if (profileData.avatar) {
            return profileData.avatar;
        }

        return null;
    }
}

