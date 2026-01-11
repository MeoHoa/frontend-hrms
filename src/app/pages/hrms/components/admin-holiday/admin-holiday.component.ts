import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { MessageService, ConfirmationService } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { ToolbarModule } from 'primeng/toolbar';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { InputTextModule } from 'primeng/inputtext';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DatePickerModule } from 'primeng/datepicker';
import { TableModule } from 'primeng/table';
import { RippleModule } from 'primeng/ripple';
import { CheckboxModule } from 'primeng/checkbox';

import { HolidayApiService } from '../../services/holiday-api.service';
import { Holiday, CreateHolidayRequest, UpdateHolidayRequest } from '../../../../core/models/holiday.model';

@Component({
    selector: 'app-admin-holiday',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        CardModule,
        ToastModule,
        DialogModule,
        ToolbarModule,
        InputIconModule,
        IconFieldModule,
        InputTextModule,
        ConfirmDialogModule,
        DatePickerModule,
        TableModule,
        RippleModule,
        CheckboxModule
    ],
    providers: [MessageService, ConfirmationService, DatePipe],
    template: `
        <p-toast />
        <p-confirmdialog [style]="{ width: '450px' }" />

        <p-toolbar styleClass="mb-6">
            <ng-template #start>
                <p-button 
                    label="Thêm ngày lễ" 
                    icon="pi pi-plus" 
                    severity="success" 
                    [rounded]="true"
                    class="mr-2"
                    (onClick)="openNew()" 
                />
                <p-button 
                    severity="danger" 
                    label="Xóa đã chọn" 
                    icon="pi pi-trash" 
                    [rounded]="true"
                    (onClick)="deleteSelectedHolidays()" 
                    [disabled]="!selectedHolidays || selectedHolidays.length === 0" 
                />
            </ng-template>
            <ng-template #end>
                <div class="flex items-center gap-3">
                    <div class="flex items-center gap-2">
                        <label class="text-sm font-semibold whitespace-nowrap">Năm:</label>
                        <p-datepicker
                            [(ngModel)]="selectedYear"
                            dateFormat="yy"
                            view="year"
                            [showIcon]="true"
                            [appendTo]="'body'"
                            placeholder="Chọn năm"
                            (onSelect)="onYearChange()"
                            [style]="{ 'min-width': '150px', 'width': '150px' }"
                            styleClass="text-sm"
                        />
                    </div>
                </div>
            </ng-template>
        </p-toolbar>

        <div class="card">
            <p-table 
                [value]="filteredHolidays()" 
                [paginator]="true" 
                [rows]="10" 
                [rowsPerPageOptions]="[10, 20, 50]"
                [showCurrentPageReport]="true"
                currentPageReportTemplate="Hiển thị {first} đến {last} trong tổng {totalRecords} ngày lễ"
                styleClass="p-datatable-sm"
                [tableStyle]="{ 'min-width': '50rem' }"
                [loading]="loading()"
                [(selection)]="selectedHolidays"
                dataKey="holidayId"
                [rowHover]="true"
            >
                <ng-template #caption>
                    <div class="flex items-center justify-between gap-4">
                        <h5 class="m-0">Quản lý nghỉ lễ</h5>
                        <div class="flex items-center gap-3">
                            <p-iconfield>
                                <p-inputicon styleClass="pi pi-search" />
                                <input 
                                    pInputText 
                                    type="text" 
                                    [(ngModel)]="searchText"
                                    (input)="onSearchChange()"
                                    placeholder="Tìm kiếm..." 
                                />
                            </p-iconfield>
                            <p-button 
                                icon="pi pi-refresh" 
                                [text]="true"
                                [rounded]="true"
                                [title]="'Làm mới'"
                                (click)="loadHolidays()"
                                [loading]="loading()"
                            />
                        </div>
                    </div>
                </ng-template>

                <ng-template #header>
                    <tr>
                        <th style="width: 3rem">
                            <p-tableHeaderCheckbox />
                        </th>
                        <th style="width: 50%">Tên ngày lễ</th>
                        <th style="width: 25%">Ngày</th>
                        <th style="width: 22%">Thao tác</th>
                    </tr>
                </ng-template>
                <ng-template #body let-holiday>
                    <tr>
                        <td>
                            <p-tableCheckbox [value]="holiday" />
                        </td>
                        <td>{{ holiday.holidayName }}</td>
                        <td>{{ formatDate(holiday.holidayDate) }}</td>
                        <td>
                            <p-button 
                                icon="pi pi-pencil" 
                                class="mr-2" 
                                [rounded]="true" 
                                [outlined]="true" 
                                (click)="editHoliday(holiday)" 
                                [title]="'Chỉnh sửa'"
                            />
                            <p-button 
                                icon="pi pi-trash" 
                                severity="danger" 
                                [rounded]="true" 
                                [outlined]="true" 
                                (click)="deleteHoliday(holiday)" 
                                [title]="'Xóa'"
                            />
                        </td>
                    </tr>
                </ng-template>
                <ng-template #empty>
                    <tr>
                        <td colspan="4" class="text-center py-8">
                            <div class="flex flex-col items-center gap-4">
                                <i class="pi pi-calendar-times text-6xl text-surface-400"></i>
                                <span class="text-lg text-surface-500">Chưa có ngày lễ nào</span>
                            </div>
                        </td>
                    </tr>
                </ng-template>
            </p-table>
        </div>

        <!-- Create/Edit Holiday Dialog -->
        <p-dialog
            [(visible)]="holidayDialog"
            [style]="{ width: '500px' }"
            [header]="holidayDialogTitle"
            [modal]="true"
            [closable]="true"
        >
            <ng-template #content>
                <div class="flex flex-col gap-4">
                    <div class="flex flex-col gap-2">
                        <label for="holidayName" class="block font-bold mb-2">
                            Tên ngày lễ <span class="text-red-500">*</span>
                        </label>
                        <input
                            id="holidayName"
                            type="text"
                            pInputText
                            [(ngModel)]="holiday.holidayName"
                            placeholder="Ví dụ: Tết Dương Lịch, Quốc tế Lao động..."
                            required
                            [disabled]="saving"
                        />
                        <small class="text-red-500" *ngIf="submitted && !holiday.holidayName">
                            Tên ngày lễ là bắt buộc.
                        </small>
                    </div>

                    <div class="flex flex-col gap-2">
                        <label for="holidayDate" class="block font-bold mb-2">
                            Ngày <span class="text-red-500">*</span>
                        </label>
                        <p-datepicker
                            id="holidayDate"
                            [(ngModel)]="holidayDate"
                            dateFormat="dd/mm/yy"
                            [showIcon]="true"
                            [appendTo]="'body'"
                            placeholder="Chọn ngày"
                            [disabled]="saving"
                            required
                        />
                        <small class="text-red-500" *ngIf="submitted && !holidayDate">
                            Ngày là bắt buộc.
                        </small>
                    </div>
                </div>
            </ng-template>

            <ng-template #footer>
                <p-button 
                    label="Hủy" 
                    icon="pi pi-times" 
                    severity="secondary"
                    [text]="true"
                    [rounded]="true"
                    (onClick)="hideDialog()"
                    [disabled]="saving"
                />
                <p-button 
                    [label]="editingHolidayId ? 'Cập nhật' : 'Thêm'" 
                    icon="pi pi-check" 
                    severity="success"
                    [rounded]="true"
                    (onClick)="saveHoliday()"
                    [loading]="saving"
                />
            </ng-template>
        </p-dialog>
    `
})
export class AdminHolidayComponent implements OnInit {
    private holidayApiService = inject(HolidayApiService);
    private messageService = inject(MessageService);
    private confirmationService = inject(ConfirmationService);
    private datePipe = inject(DatePipe);

    holidays = signal<Holiday[]>([]);
    filteredHolidays = signal<Holiday[]>([]);
    loading = signal<boolean>(false);
    holidayDialog = false;
    saving = false;
    submitted = false;
    selectedYear: Date | null = null;
    selectedHolidays: Holiday[] = [];
    editingHolidayId: number | null = null;
    holidayDialogTitle = 'Thêm ngày lễ mới';
    searchText: string = '';

    // Form data
    holiday: CreateHolidayRequest = {
        holidayName: '',
        holidayDate: ''
    };
    holidayDate: Date | null = null;

    ngOnInit() {
        // Set default year to current year
        this.selectedYear = new Date();
        // Initialize filtered holidays
        this.filteredHolidays.set([]);
        this.loadHolidays();
    }

    async loadHolidays() {
        this.loading.set(true);
        try {
            const year = this.selectedYear ? this.selectedYear.getFullYear() : undefined;
            const data = await this.holidayApiService.getHolidaysAsync(year);
            // Sort by date
            data.sort((a, b) => {
                const dateA = new Date(a.holidayDate).getTime();
                const dateB = new Date(b.holidayDate).getTime();
                return dateA - dateB;
            });
            this.holidays.set(data);
            this.selectedHolidays = []; // Clear selection when reloading
            this.applyFilter(); // Apply search filter after loading
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải danh sách ngày lễ',
                life: 5000
            });
        } finally {
            this.loading.set(false);
        }
    }

    onYearChange() {
        this.loadHolidays();
    }

    onSearchChange() {
        this.applyFilter();
    }

    applyFilter() {
        let filtered = [...this.holidays()];
        
        // Apply search filter
        if (this.searchText && this.searchText.trim()) {
            const searchLower = this.searchText.toLowerCase().trim();
            filtered = filtered.filter(holiday => 
                holiday.holidayName.toLowerCase().includes(searchLower) ||
                this.formatDate(holiday.holidayDate).toLowerCase().includes(searchLower)
            );
        }
        
        this.filteredHolidays.set(filtered);
    }

    openNew() {
        this.editingHolidayId = null;
        this.holiday = {
            holidayName: '',
            holidayDate: ''
        };
        this.holidayDate = null;
        this.submitted = false;
        this.holidayDialogTitle = 'Thêm ngày lễ mới';
        this.holidayDialog = true;
    }

    editHoliday(holiday: Holiday) {
        this.editingHolidayId = holiday.holidayId;
        this.holiday = {
            holidayName: holiday.holidayName,
            holidayDate: ''
        };
        this.holidayDate = holiday.holidayDate ? (typeof holiday.holidayDate === 'string' ? new Date(holiday.holidayDate) : holiday.holidayDate) : null;
        this.submitted = false;
        this.holidayDialogTitle = 'Chỉnh sửa ngày lễ';
        this.holidayDialog = true;
    }

    hideDialog() {
        this.holidayDialog = false;
        this.submitted = false;
        this.editingHolidayId = null;
    }

    async saveHoliday() {
        this.submitted = true;

        // Validation
        if (!this.holiday.holidayName || !this.holidayDate) {
            return;
        }

        // Format date
        const formattedDate = this.datePipe.transform(this.holidayDate, 'yyyy-MM-dd') || '';
        if (!formattedDate) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: 'Ngày không hợp lệ',
                life: 5000
            });
            return;
        }

        this.saving = true;
        try {
            if (this.editingHolidayId) {
                // Update existing holiday
                const updateRequest: UpdateHolidayRequest = {
                    holidayName: this.holiday.holidayName,
                    holidayDate: formattedDate
                };
                await this.holidayApiService.updateHolidayAsync(this.editingHolidayId, updateRequest);
                this.messageService.add({
                    severity: 'success',
                    summary: 'Thành công',
                    detail: 'Cập nhật ngày lễ thành công!',
                    life: 3000
                });
            } else {
                // Create new holiday
                this.holiday.holidayDate = formattedDate;
                await this.holidayApiService.createHolidayAsync(this.holiday);
                this.messageService.add({
                    severity: 'success',
                    summary: 'Thành công',
                    detail: 'Thêm ngày lễ thành công!',
                    life: 3000
                });
            }
            this.hideDialog();
            await this.loadHolidays();
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || (this.editingHolidayId ? 'Không thể cập nhật ngày lễ' : 'Không thể thêm ngày lễ'),
                life: 5000
            });
        } finally {
            this.saving = false;
        }
    }

    deleteHoliday(holiday: Holiday) {
        this.confirmationService.confirm({
            message: `Bạn có chắc chắn muốn xóa ngày lễ "${holiday.holidayName}" (${this.formatDate(holiday.holidayDate)}) không?`,
            header: 'Xác nhận xóa',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-danger',
            accept: async () => {
                try {
                    await this.holidayApiService.deleteHolidayAsync(holiday.holidayId);
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Thành công',
                        detail: 'Xóa ngày lễ thành công!',
                        life: 3000
                    });
                    await this.loadHolidays();
                    this.selectedHolidays = []; // Clear selection
                } catch (error: any) {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Lỗi',
                        detail: error.message || 'Không thể xóa ngày lễ',
                        life: 5000
                    });
                }
            }
        });
    }

    deleteSelectedHolidays() {
        if (!this.selectedHolidays || this.selectedHolidays.length === 0) return;

        const count = this.selectedHolidays.length;
        this.confirmationService.confirm({
            message: `Bạn có chắc chắn muốn xóa ${count} ngày lễ đã chọn không?`,
            header: 'Xác nhận xóa hàng loạt',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-danger',
            accept: async () => {
                const holidaysToDelete = [...this.selectedHolidays];
                let successCount = 0;
                let errorCount = 0;
                const errors: string[] = [];

                for (const holiday of holidaysToDelete) {
                    try {
                        await this.holidayApiService.deleteHolidayAsync(holiday.holidayId);
                        successCount++;
                    } catch (error: any) {
                        errorCount++;
                        errors.push(`${holiday.holidayName}: ${error.message || 'Lỗi không xác định'}`);
                    }
                }

                if (successCount > 0) {
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Thành công',
                        detail: `Đã xóa thành công ${successCount} ngày lễ${errorCount > 0 ? `, ${errorCount} lỗi` : ''}`,
                        life: 5000
                    });
                }

                if (errorCount > 0) {
                    this.messageService.add({
                        severity: 'warn',
                        summary: 'Cảnh báo',
                        detail: `Không thể xóa ${errorCount} ngày lễ: ${errors.join('; ')}`,
                        life: 7000
                    });
                }

                await this.loadHolidays();
                this.selectedHolidays = []; // Clear selection
            }
        });
    }

    formatDate(date: string | Date | null | undefined): string {
        if (!date) return '-';
        return this.datePipe.transform(date, 'dd/MM/yyyy') || '-';
    }
}

