import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TableModule, Table } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { TextareaModule } from 'primeng/textarea';
import { TagModule } from 'primeng/tag';
import { ToolbarModule } from 'primeng/toolbar';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { LeaveRequestApiService } from '../../services/leave-request-api.service';
import { 
    LeaveRequest, 
    LeaveRequestResponse, 
    CreateLeaveRequestRequest,
    UpdateLeaveRequestRequest,
    LeaveType,
    LeaveRequestStatus 
} from '../../../../core/models/leave-request.model';
import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-leave-request',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        CardModule,
        ToastModule,
        TableModule,
        DialogModule,
        SelectModule,
        InputTextModule,
        DatePickerModule,
        TextareaModule,
        TagModule,
        ToolbarModule,
        ConfirmDialogModule,
        InputIconModule,
        IconFieldModule
    ],
    providers: [MessageService, ConfirmationService, DatePipe],
    template: `
        <p-toast />
        <p-confirmdialog [style]="{ width: '450px' }" />
            <p-toolbar styleClass="mb-6">
                <ng-template #start>
                    <p-button 
                        label="Thêm đơn" 
                        icon="pi pi-plus" 
                        severity="success" 
                        [rounded]="true"
                        class="ml-4" 
                        (onClick)="openNew()" 
                    />
                    <p-button 
                        severity="danger" 
                        label="Xóa đã chọn" 
                        icon="pi pi-trash" 
                        [rounded]="true"
                        class="ml-2"
                        (onClick)="deleteSelectedRequests()" 
                        [disabled]="!selectedRequests || selectedRequests.length === 0" 
                    />
                </ng-template>

                <ng-template #end>
                    <p-button 
                        label="Xuất Excel" 
                        icon="pi pi-upload" 
                        severity="info"
                        [rounded]="true"
                        [disabled]="!selectedRequests || selectedRequests.length === 0"
                        [title]="'Xuất Excel'"
                        (onClick)="exportCSV()"
                    />
                </ng-template>
            </p-toolbar>

            <!-- History Table -->
            <div class="card">
                <p-table
                    #dt
                    [value]="requests()"
                    [loading]="loading()"
                    [tableStyle]="{ 'min-width': '50rem' }"
                    [paginator]="true"
                    [rows]="10"
                    [globalFilterFields]="['leaveType', 'fromDate', 'toDate', 'reason', 'status', 'adminName']"
                    [(selection)]="selectedRequests"
                    [rowHover]="true"
                    dataKey="requestId"
                    currentPageReportTemplate="Hiển thị {first} đến {last} trong tổng {totalRecords} đơn"
                    [showCurrentPageReport]="true"
                    [rowsPerPageOptions]="[10, 20, 30]"
                >
                    <ng-template #caption>
                        <div class="flex items-center justify-between gap-4">
                            <h5 class="m-0">Danh sách đơn nghỉ phép</h5>
                            <div class="flex items-center gap-3">
                                <p-datepicker
                                    [(ngModel)]="selectedMonthYear"
                                    dateFormat="mm/yy"
                                    view="month"
                                    [showIcon]="true"
                                    [appendTo]="'body'"
                                    placeholder="Chọn tháng/năm"
                                    (onSelect)="onMonthYearChange()"
                                    [showClear]="false"
                                    styleClass="w-48"
                                />
                                <p-iconfield>
                                    <p-inputicon styleClass="pi pi-search" />
                                    <input 
                                        pInputText 
                                        type="text" 
                                        (input)="onGlobalFilter(dt, $event)" 
                                        placeholder="Tìm kiếm..." 
                                    />
                                </p-iconfield>
                                <p-button 
                                    icon="pi pi-refresh" 
                                    [text]="true"
                                    [rounded]="true"
                                    [title]="'Làm mới'"
                                    (click)="loadRequests()"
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
                            <th style="min-width: 12rem">Loại phép</th>
                            <th style="min-width: 12rem">Từ ngày</th>
                            <th style="min-width: 12rem">Đến ngày</th>
                            <th style="min-width: 8rem">Số ngày</th>
                            <th style="min-width: 20rem">Lý do</th>
                            <th style="min-width: 10rem">Trạng thái</th>
                            <th style="min-width: 12rem">Người duyệt</th>
                            <th style="min-width: 12rem">Thao tác</th>
                        </tr>
                    </ng-template>

                    <ng-template #body let-request>
                        <tr>
                            <td style="width: 3rem">
                                <p-tableCheckbox [value]="request" />
                            </td>
                            <td>{{ request.leaveType }}</td>
                            <td>{{ formatDate(request.fromDate) }}</td>
                            <td>{{ formatDate(request.toDate) }}</td>
                            <td>{{ calculateDays(request.fromDate, request.toDate) }} ngày</td>
                            <td>{{ request.reason }}</td>
                            <td>
                                <p-tag 
                                    [value]="getStatusLabel(request.status)" 
                                    [severity]="getStatusSeverity(request.status)" 
                                />
                            </td>
                            <td>
                                {{ request.adminName || '-' }}
                            </td>
                            <td>
                                <div class="flex gap-2">
                                    <p-button 
                                        *ngIf="canEdit(request.status)"
                                        icon="pi pi-pencil" 
                                        severity="info"
                                        [rounded]="true"
                                        [outlined]="true"
                                        [title]="'Chỉnh sửa'"
                                        (click)="editRequest(request)"
                                    />
                                    <p-button 
                                        *ngIf="canCancel(request.status)"
                                        icon="pi pi-trash" 
                                        severity="danger" 
                                        [rounded]="true"
                                        [outlined]="true"
                                        [title]="'Xóa đơn'"
                                        (click)="confirmDelete(request)"
                                    />
                                    <span *ngIf="!canEdit(request.status) && !canCancel(request.status)" class="text-surface-500">-</span>
                                </div>
                            </td>
                        </tr>
                    </ng-template>

                    <ng-template #emptymessage>
                        <tr>
                            <td colspan="9" class="text-center py-8">
                                <div class="flex flex-col items-center gap-4">
                                    <i class="pi pi-calendar-times text-6xl text-surface-400"></i>
                                    <span class="text-lg text-surface-500">Không có đơn nghỉ phép</span>
                                </div>
                            </td>
                        </tr>
                    </ng-template>
                </p-table>
            </div>

        <!-- Create/Edit Dialog -->
        <p-dialog 
            [(visible)]="requestDialog" 
            [style]="{ width: '600px' }" 
            [header]="dialogTitle" 
            [modal]="true"
            [closable]="true"
        >
            <ng-template #content>
                <div class="flex flex-col gap-6">
                    <div class="flex flex-col gap-2">
                        <label for="leavetypeId" class="block font-bold mb-2">
                            Loại nghỉ phép <span class="text-red-500">*</span>
                        </label>
                        <p-select
                            id="leavetypeId"
                            [(ngModel)]="leaveRequest.leavetypeId"
                            [options]="leaveTypes()"
                            optionLabel="name"
                            optionValue="id"
                            placeholder="Chọn loại nghỉ phép"
                            [showClear]="true"
                            required
                        />
                        <small class="text-red-500" *ngIf="submitted && !leaveRequest.leavetypeId">
                            Loại nghỉ phép là bắt buộc.
                        </small>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="flex flex-col gap-2 w-full">
                            <label for="fromDate" class="block font-bold mb-2">
                                Từ ngày <span class="text-red-500">*</span>
                            </label>
                            <p-datepicker
                                id="fromDate"
                                [(ngModel)]="leaveRequest.fromDate"
                                [showIcon]="true"
                                [minDate]="minDate"
                                [appendTo]="'body'"
                                (onSelect)="onFromDateChange()"
                                required
                            />
                            <small class="text-red-500" *ngIf="submitted && !leaveRequest.fromDate">
                                Từ ngày là bắt buộc.
                            </small>
                        </div>

                        <div class="flex flex-col gap-2 w-full">
                            <label for="toDate" class="block font-bold mb-2">
                                Đến ngày <span class="text-red-500">*</span>
                            </label>
                            <p-datepicker
                                id="toDate"
                                [(ngModel)]="leaveRequest.toDate"
                                [showIcon]="true"
                                [minDate]="minToDate"
                                [appendTo]="'body'"
                                required
                            />
                            <small class="text-red-500" *ngIf="submitted && !leaveRequest.toDate">
                                Đến ngày là bắt buộc.
                            </small>
                            <small class="text-red-500" *ngIf="submitted && hasDateError()">
                                Đến ngày phải lớn hơn hoặc bằng từ ngày.
                            </small>
                        </div>
                    </div>

                    <div class="flex flex-col gap-2">
                        <label for="reason" class="block font-bold mb-2">
                            Lý do <span class="text-red-500">*</span>
                        </label>
                        <textarea
                            id="reason"
                            pTextarea
                            [(ngModel)]="leaveRequest.reason"
                            rows="5"
                            placeholder="Nhập lý do xin nghỉ phép..."
                            required
                        ></textarea>
                        <small class="text-red-500" *ngIf="submitted && !leaveRequest.reason">
                            Lý do là bắt buộc.
                        </small>
                    </div>

                    <div *ngIf="leaveRequest.fromDate && leaveRequest.toDate && !hasDateError()" 
                         class="p-4 bg-surface-100 dark:bg-surface-800 rounded">
                        <p class="font-semibold">
                            Tổng số ngày nghỉ: <span class="text-primary">{{ calculateDays(leaveRequest.fromDate, leaveRequest.toDate) }}</span> ngày
                        </p>
                    </div>
                </div>
            </ng-template>

            <ng-template #footer>
                <p-button 
                    label="Hủy" 
                    icon="pi pi-times" 
                    text 
                    (click)="hideDialog()" 
                />
                <p-button 
                    [label]="isEditMode ? 'Cập nhật' : 'Gửi đơn'" 
                    [icon]="isEditMode ? 'pi pi-save' : 'pi pi-check'" 
                    (onClick)="saveRequest()"
                    [loading]="saving()"
                />
            </ng-template>
        </p-dialog>
    `
})
export class LeaveRequestComponent implements OnInit {
    private leaveRequestApiService = inject(LeaveRequestApiService);
    private messageService = inject(MessageService);
    private confirmationService = inject(ConfirmationService);
    private datePipe = inject(DatePipe);

    requests = signal<LeaveRequestResponse[]>([]);
    leaveTypes = signal<LeaveType[]>([]);
    loading = signal<boolean>(false);
    saving = signal<boolean>(false);
    selectedRequests: LeaveRequestResponse[] = [];
    
    requestDialog = false;
    submitted = false;
    selectedStatus: string | null = null;
    selectedMonthYear: Date = new Date(); // Mặc định tháng/năm hiện tại
    isEditMode = false;
    currentRequestId: number | null = null;
    dialogTitle = 'Tạo đơn xin nghỉ phép';
    
    leaveRequest: {
        leavetypeId: number;
        fromDate: string | Date | null;
        toDate: string | Date | null;
        reason: string;
    } = {
        leavetypeId: 0,
        fromDate: null,
        toDate: null,
        reason: ''
    };
    
    minDate = new Date();
    minToDate = new Date();

    statusOptions = [
        { label: 'Tất cả', value: null },
        { label: 'Chờ duyệt', value: LeaveRequestStatus.PENDING },
        { label: 'Đã duyệt', value: LeaveRequestStatus.APPROVED },
        { label: 'Từ chối', value: LeaveRequestStatus.REJECTED }
    ];

    async ngOnInit() {
        // Load leave types và requests song song
        await Promise.all([
            this.loadLeaveTypes(),
            this.loadRequests()
        ]);
    }

    async loadLeaveTypes() {
        try {
            const types = await this.leaveRequestApiService.getLeaveTypesAsync();
            this.leaveTypes.set(types);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải danh sách loại nghỉ phép',
                life: 5000
            });
        }
    }

    async loadRequests() {
        this.loading.set(true);
        try {
            const status = this.selectedStatus || undefined;
            const year = this.selectedMonthYear.getFullYear();
            const month = this.selectedMonthYear.getMonth() + 1;
            
            // Gọi API với year và month params
            const data = await this.leaveRequestApiService.getMyRequestsAsync(status, year, month);
            this.requests.set(data);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải danh sách đơn nghỉ phép',
                life: 5000
            });
        } finally {
            this.loading.set(false);
        }
    }

    onMonthYearChange() {
        this.loadRequests();
    }

    clearFilters() {
        this.selectedStatus = null;
        this.selectedMonthYear = new Date(); // Reset về tháng/năm hiện tại
        this.loadRequests();
    }

    onGlobalFilter(table: Table, event: Event) {
        const value = (event.target as HTMLInputElement).value;
        table.filterGlobal(value, 'contains');
    }

    deleteSelectedRequests() {
        if (!this.selectedRequests || this.selectedRequests.length === 0) {
            return;
        }

        this.confirmationService.confirm({
            message: `Bạn có chắc chắn muốn xóa ${this.selectedRequests.length} đơn nghỉ phép đã chọn không?`,
            header: 'Xác nhận xóa',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-danger',
            accept: async () => {
                try {
                    const deletePromises = this.selectedRequests.map(request => 
                        this.leaveRequestApiService.deleteLeaveRequestAsync(request.requestId)
                    );
                    await Promise.all(deletePromises);
                    
                    this.messageService.add({
                        severity: 'success',
                        summary: 'Thành công',
                        detail: `Đã xóa ${this.selectedRequests.length} đơn nghỉ phép`,
                        life: 3000
                    });

                    this.selectedRequests = [];
                    await this.loadRequests();
                } catch (error: any) {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Lỗi',
                        detail: error.message || 'Không thể xóa các đơn nghỉ phép',
                        life: 5000
                    });
                }
            }
        });
    }

    exportCSV() {
        if (!this.selectedRequests || this.selectedRequests.length === 0) {
            return;
        }

        // Export selected requests to CSV
        const csvHeader = ['Loại phép', 'Từ ngày', 'Đến ngày', 'Số ngày', 'Lý do', 'Trạng thái', 'Người duyệt'];
        const csvData = this.selectedRequests.map(request => [
            request.leaveType,
            this.formatDate(request.fromDate),
            this.formatDate(request.toDate),
            this.calculateDays(request.fromDate, request.toDate) + ' ngày',
            request.reason,
            this.getStatusLabel(request.status),
            request.adminName || '-'
        ]);

        const csvContent = [
            csvHeader.join(','),
            ...csvData.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        ].join('\n');

        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `don-nghi-phep-${new Date().getTime()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    openNew() {
        this.isEditMode = false;
        this.currentRequestId = null;
        this.dialogTitle = 'Tạo đơn xin nghỉ phép';
        this.leaveRequest = {
            leavetypeId: 0,
            fromDate: null,
            toDate: null,
            reason: ''
        };
        this.submitted = false;
        this.requestDialog = true;
        this.minDate = new Date();
        this.minToDate = new Date();
    }

    editRequest(request: LeaveRequestResponse) {
        this.isEditMode = true;
        this.currentRequestId = request.requestId;
        this.dialogTitle = 'Chỉnh sửa đơn xin nghỉ phép';
        
        // Find leaveTypeId from leaveTypes
        const leaveType = this.leaveTypes().find(lt => lt.name === request.leaveType);
        
        this.leaveRequest = {
            leavetypeId: leaveType?.id || 0,
            fromDate: new Date(request.fromDate),
            toDate: new Date(request.toDate),
            reason: request.reason
        };
        
        // Set min dates
        const fromDate = new Date(request.fromDate);
        this.minDate = fromDate < new Date() ? fromDate : new Date();
        this.minToDate = new Date(request.fromDate);
        
        this.submitted = false;
        this.requestDialog = true;
    }

    hideDialog() {
        this.requestDialog = false;
        this.submitted = false;
    }

    onFromDateChange() {
        if (this.leaveRequest.fromDate) {
            // Nếu fromDate được chọn, set minToDate = fromDate
            const fromDate = this.leaveRequest.fromDate instanceof Date 
                ? this.leaveRequest.fromDate 
                : new Date(this.leaveRequest.fromDate);
            this.minToDate = new Date(fromDate);
            
            // Nếu toDate hiện tại < fromDate, reset toDate
            if (this.leaveRequest.toDate) {
                const toDate = this.leaveRequest.toDate instanceof Date 
                    ? this.leaveRequest.toDate 
                    : new Date(this.leaveRequest.toDate);
                if (toDate < fromDate) {
                    this.leaveRequest.toDate = null;
                }
            }
        }
    }

    hasDateError(): boolean {
        if (!this.leaveRequest.fromDate || !this.leaveRequest.toDate) {
            return false;
        }
        const fromDate = this.leaveRequest.fromDate instanceof Date 
            ? this.leaveRequest.fromDate 
            : new Date(this.leaveRequest.fromDate as string);
        const toDate = this.leaveRequest.toDate instanceof Date 
            ? this.leaveRequest.toDate 
            : new Date(this.leaveRequest.toDate as string);
        return toDate < fromDate;
    }

    async saveRequest() {
        this.submitted = true;

        // Validation
        if (!this.leaveRequest.leavetypeId || !this.leaveRequest.fromDate || 
            !this.leaveRequest.toDate || !this.leaveRequest.reason || 
            this.hasDateError()) {
            return;
        }

        this.saving.set(true);
        try {
            // Format dates to string (YYYY-MM-DD)
            const requestData = {
                leavetypeId: this.leaveRequest.leavetypeId,
                fromDate: this.formatDateForApi(this.leaveRequest.fromDate),
                toDate: this.formatDateForApi(this.leaveRequest.toDate),
                reason: this.leaveRequest.reason.trim()
            };

            if (this.isEditMode && this.currentRequestId) {
                // Update existing request
                await this.leaveRequestApiService.updateLeaveRequestAsync(this.currentRequestId, requestData);
                
                this.messageService.add({
                    severity: 'success',
                    summary: 'Thành công',
                    detail: 'Cập nhật đơn xin nghỉ phép thành công!',
                    life: 3000
                });
            } else {
                // Create new request
                await this.leaveRequestApiService.createLeaveRequestAsync(requestData);
                
                this.messageService.add({
                    severity: 'success',
                    summary: 'Thành công',
                    detail: 'Gửi đơn xin nghỉ phép thành công!',
                    life: 3000
                });
            }

            this.hideDialog();
            await this.loadRequests();
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || (this.isEditMode ? 'Không thể cập nhật đơn xin nghỉ phép' : 'Không thể gửi đơn xin nghỉ phép'),
                life: 5000
            });
        } finally {
            this.saving.set(false);
        }
    }

    canEdit(status: string): boolean {
        return status.toLowerCase() == LeaveRequestStatus.PENDING.toLowerCase();
    }   

    canCancel(status: string): boolean {
        return status.toLowerCase() == LeaveRequestStatus.PENDING.toLowerCase();
    }

    confirmDelete(request: LeaveRequestResponse) {
        this.confirmationService.confirm({
            message: `Bạn có chắc chắn muốn xóa đơn nghỉ phép này không?`,
            header: 'Xác nhận xóa đơn',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => {
                this.deleteRequest(request.requestId);
            }
        });
    }

    async deleteRequest(requestId: number) {
        try {
            await this.leaveRequestApiService.deleteLeaveRequestAsync(requestId);
            
            this.messageService.add({
                severity: 'success',
                summary: 'Thành công',
                detail: 'Xóa đơn nghỉ phép thành công!',
                life: 3000
            });

            await this.loadRequests();
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể xóa đơn nghỉ phép',
                life: 5000
            });
        }
    }

    formatDate(date: string | Date | null | undefined): string {
        if (!date) return '-';
        return this.datePipe.transform(date, 'dd/MM/yyyy') || '-';
    }

    formatDateForApi(date: string | Date): string {
        if (date instanceof Date) {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        }
        return date;
    }

    calculateDays(fromDate: string | Date, toDate: string | Date): number {
        if (!fromDate || !toDate) return 0;
        
        const from = fromDate instanceof Date ? fromDate : new Date(fromDate);
        const to = toDate instanceof Date ? toDate : new Date(toDate);
        
        // Reset time to 00:00:00
        from.setHours(0, 0, 0, 0);
        to.setHours(0, 0, 0, 0);
        
        const diffTime = to.getTime() - from.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
        
        return diffDays > 0 ? diffDays : 0;
    }

    getStatusLabel(status: string): string {
        switch (status.toUpperCase()) {
            case LeaveRequestStatus.PENDING:
                return 'Chờ duyệt';
            case LeaveRequestStatus.APPROVED:
                return 'Đã duyệt';
            case LeaveRequestStatus.REJECTED:
                return 'Từ chối';
            case LeaveRequestStatus.CANCELLED:
                return 'Đã hủy';
            default:
                return status;
        }
    }

    getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | null | undefined {
        switch (status.toUpperCase()) {
            case LeaveRequestStatus.PENDING:
                return 'warn';
            case LeaveRequestStatus.APPROVED:
                return 'success';
            case LeaveRequestStatus.REJECTED:
                return 'danger';
            case LeaveRequestStatus.CANCELLED:
                return 'secondary';
            default:
                return null;
        }
    }
}

