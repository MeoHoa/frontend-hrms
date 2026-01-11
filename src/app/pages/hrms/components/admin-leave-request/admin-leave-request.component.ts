import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { TextareaModule } from 'primeng/textarea';
import { TagModule } from 'primeng/tag';
import { ToolbarModule } from 'primeng/toolbar';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { InputTextModule } from 'primeng/inputtext';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TabsModule } from 'primeng/tabs';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { RippleModule } from 'primeng/ripple';
import { LeaveRequestApiService } from '../../services/leave-request-api.service';
import { EmployeeApiService } from '../../services/employee-api.service';
import { LeaveRequestResponse, RejectLeaveRequestRequest, LeaveRequestStatus } from '../../../../core/models/leave-request.model';
import { Employee } from '../../../../core/models/employee.model';
import { PaginatedResponse } from '../../../../core/models/api-response.model';

interface EmployeeLeaveGroup {
    key: string;
    employeeId: string | number;
    userFullName: string;
    userEmail: string;
    userId?: number;
    requests: LeaveRequestResponse[];
}

interface ExpandedRows {
    [key: string]: boolean;
}

@Component({
    selector: 'app-admin-leave-request',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        CardModule,
        ToastModule,
        TableModule,
        DialogModule,
        TextareaModule,
        TagModule,
        ToolbarModule,
        InputIconModule,
        IconFieldModule,
        InputTextModule,
        ConfirmDialogModule,
        TabsModule,
        SelectModule,
        DatePickerModule,
        RippleModule
    ],
    providers: [MessageService, ConfirmationService, DatePipe],
    template: `
        <p-toast />
        <p-confirmdialog [style]="{ width: '450px' }" />

        <div class="card">
<div class="mb-6 flex items-center justify-between">
                <h2 class="text-2xl font-bold m-0">Quản lý đơn nghỉ phép</h2>
            </div>
            <p-tabs [value]="activeTabIndex">
                <p-tablist>
                    <p-tab [value]="0">Danh sách đơn nghỉ phép</p-tab>
                    <p-tab [value]="1">Duyệt đơn</p-tab>
                </p-tablist>

                <p-tabpanels>
                    <p-tabpanel [value]="0">
                        <div class="card">
                            <p-table
                                #dtAll
                                [value]="employeeGroups()"
                                [loading]="loadingAll()"
                                [tableStyle]="{ 'min-width': '70rem' }"
                                [paginator]="true"
                                [rows]="pageSizeAll"
                                [first]="firstAll()"
                                [totalRecords]="totalRecordsAll()"
                                (onPage)="onPageChangeAll($event)"
                                [expandedRowKeys]="expandedRows"
                                dataKey="key"
                            >
                                <ng-template #caption>
                                    <div class="flex flex-wrap items-center justify-between gap-4 mb-4">
                                            <div class="flex items-center gap-2">
                                                <label class="text-sm font-semibold whitespace-nowrap">Nhân viên:</label>
                                                <p-select 
                                                    [(ngModel)]="filterEmployeeId" 
                                                    [options]="employeeOptions" 
                                                    optionLabel="label" 
                                                    optionValue="value"
                                                    placeholder="Tất cả"
                                                    [style]="{ 'width': '150px' }"
                                                    (onChange)="onFilterChange()"
                                                    [loading]="loadingEmployees()"
                                                />
                                            </div>
                                            <div class="flex items-center gap-2">
                                                <label class="text-sm font-semibold whitespace-nowrap">Trạng thái:</label>
                                                <p-select 
                                                    [(ngModel)]="filterStatus" 
                                                    [options]="statusOptions" 
                                                    optionLabel="label" 
                                                    optionValue="value"
                                                    placeholder="Tất cả"
                                                    [style]="{ 'width': '100px' }"
                                                    (onChange)="onFilterChange()"
                                                />
                                            </div>
                                            <div class="flex items-center gap-2">
                                                <label class="text-sm font-semibold whitespace-nowrap">Tháng/Năm:</label>
                                                <p-datepicker 
                                                    [(ngModel)]="filterMonthYear" 
                                                    view="month" 
                                                    dateFormat="mm/yy"
                                                    [showIcon]="true"
                                                    [appendTo]="'body'"
                                                    (onSelect)="onFilterChange()"
                                                    [style]="{ 'width': '150px' }"
                                                />
                                            </div>
                                                                                        <div class="flex items-center gap-2">

                                            <p-iconfield>
                                                <p-inputicon styleClass="pi pi-search" />
                                                <input 
                                                    pInputText 
                                                    type="text" 
                                                    [(ngModel)]="searchText"
                                                    (input)="onSearchChange()"
                                                    placeholder="Tìm kiếm..." 
                                                                                                        [style]="{ 'width': '150px' }"
                                                />
                                            </p-iconfield>
                                            <p-button 
                                                icon="pi pi-refresh" 
                                                [text]="true"
                                                [rounded]="true"
                                                [title]="'Làm mới'"
                                                (click)="loadAllRequests()"
                                                [loading]="loadingAll()"
                                            />
                                            </div>
                                    </div>
                                </ng-template>

                                <ng-template #header>
                                    <tr>
                                        <th style="width: 3rem"></th>
                                        <th style="min-width: 10rem">Mã NV</th>
                                        <th style="min-width: 16rem">Nhân viên</th>
                                        <th style="min-width: 8rem">Số đơn</th>
                                        <th style="min-width: 12rem">Trạng thái</th>
                                    </tr>
                                </ng-template>

                                <ng-template #body let-employee let-expanded="expanded">
                                    <tr>
                                        <td>
                                            <p-button 
                                                type="button" 
                                                pRipple 
                                                [pRowToggler]="employee" 
                                                [text]="true" 
                                                [rounded]="true" 
                                                [plain]="true" 
                                                [icon]="expanded ? 'pi pi-chevron-down' : 'pi pi-chevron-right'" 
                                            />
                                        </td>
                                        <td>{{ employee.employeeId || '-' }}</td>
                                        <td>
                                            <div class="flex flex-col">
                                                <span class="font-medium">{{ employee.userFullName }}</span>
                                                <span class="text-sm text-surface-500">{{ employee.userEmail }}</span>
                                            </div>
                                        </td>
                                        <td class="text-center">
                                            <p-tag [value]="employee.requests.length.toString()" severity="info" />
                                        </td>
                                        <td>
                                            <div class="flex flex-col gap-1">
                                                <p-tag 
                                                    *ngFor="let status of getUniqueStatuses(employee.requests)" 
                                                    [value]="getStatusLabel(status) + ': ' + getStatusCount(employee.requests, status)" 
                                                    [severity]="getStatusSeverity(status)"
                                                    styleClass="text-xs"
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                </ng-template>

                                <ng-template #expandedrow let-employee>
                                    <tr>
                                        <td colspan="5">
                                            <div class="p-4 bg-surface-50 dark:bg-surface-900">
                                                <h5 class="mb-4 font-semibold text-lg">{{ employee.userFullName || employee.employeeFullName }}</h5>
                                                <p-table 
                                                    [value]="employee.requests" 
                                                    [tableStyle]="{ 'min-width': '60rem' }"
                                                    styleClass="p-datatable-sm"
                                                    [rowHover]="true"
                                                >
                                                    <ng-template #header>
                                                        <tr>
                                                            <th style="min-width: 10rem">Loại phép</th>
                                                            <th style="min-width: 9rem">Từ ngày</th>
                                                            <th style="min-width: 9rem">Đến ngày</th>
                                                            <th style="min-width: 7rem">Số ngày</th>
                                                            <th style="min-width: 12rem">Lý do</th>
                                                            <th style="min-width: 8rem">Trạng thái</th>
                                                            <th style="min-width: 12rem">Người duyệt</th>
                                                            <th style="min-width: 10rem">Ngày tạo</th>
                                                        </tr>
                                                    </ng-template>
                                                    <ng-template #body let-request>
                                                        <tr [ngClass]="{'bg-blue-50 dark:bg-blue-900/20': request.status === 'Pending', 'bg-green-50 dark:bg-green-900/20': request.status === 'Approved', 'bg-red-50 dark:bg-red-900/20': request.status === 'Rejected'}">
                                                            <td>
                                                                <div class="flex items-center gap-2">
                                                                    <i class="pi pi-calendar text-primary text-sm"></i>
                                                                    <span class="font-medium">{{ request.leaveType }}</span>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <span class="font-medium">{{ formatDate(request.fromDate) }}</span>
                                                            </td>
                                                            <td>
                                                                <span class="font-medium">{{ formatDate(request.toDate) }}</span>
                                                            </td>
                                                            <td>
                                                                <span class="font-semibold text-primary">{{ calculateDays(request.fromDate, request.toDate) }}</span>
                                                                <span class="text-sm text-surface-500"> ngày</span>
                                                            </td>
                                                            <td>
                                                                <span class="text-sm text-surface-700">{{ request.reason || '-' }}</span>
                                                            </td>
                                                            <td>
                                                                <p-tag 
                                                                    [value]="getStatusLabel(request.status)" 
                                                                    [severity]="getStatusSeverity(request.status)" 
                                                                    styleClass="text-xs"
                                                                />
                                                            </td>
                                                            <td>
                                                                <div class="flex flex-col">
                                                                    <span class="text-sm font-medium">{{ request.adminFullName || request.adminName || '-' }}</span>
                                                                    <span *ngIf="request.processedDate" class="text-xs text-surface-500">{{ formatDate(request.processedDate) }}</span>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <span class="text-sm text-surface-600">{{ formatDateTime(request.createdAt) }}</span>
                                                            </td>
                                                        </tr>
                                                    </ng-template>
                                                    <ng-template #emptymessage>
                                                        <tr>
                                                            <td colspan="8" class="text-center py-4">
                                                                <span class="text-surface-500">Không có đơn nghỉ phép</span>
                                                            </td>
                                                        </tr>
                                                    </ng-template>
                                                </p-table>
                                            </div>
                                        </td>
                                    </tr>
                                </ng-template>

                                <ng-template #emptymessage>
                                    <tr>
                                        <td colspan="5" class="text-center py-8">
                                            <div class="flex flex-col items-center gap-4">
                                                <i class="pi pi-inbox text-6xl text-surface-400"></i>
                                                <span class="text-lg text-surface-500">Không có dữ liệu</span>
                                            </div>
                                        </td>
                                    </tr>
                                </ng-template>
                            </p-table>
                        </div>
                    </p-tabpanel>

                    <!-- Tab 2: Duyệt đơn -->
                      
                    <p-tabpanel [value]="1">
                        <div class="card">
                            <p-table
                                #dtPending
                                [value]="requests()"
                                [loading]="loading()"
                                [tableStyle]="{ 'min-width': '50rem' }"
                                [paginator]="true"
                                [rows]="pageSize"
                                [first]="first()"
                                [totalRecords]="totalRecords()"
                                (onPage)="onPageChange($event)"
                                [globalFilterFields]="['leaveType', 'fromDate', 'toDate', 'reason', 'employeeFullName', 'employeeEmail', 'userFullName', 'userEmail']"
                                currentPageReportTemplate="Hiển thị {first} đến {last} trong tổng {totalRecords} đơn"
                                [showCurrentPageReport]="true"
                                [rowsPerPageOptions]="[10, 20, 30, 50]"
                                [(selection)]="selectedRequests"
                                dataKey="requestId"
                                [rowHover]="true"
                            >
 <ng-template #caption>
                        <div class="flex items-center justify-between gap-4">
                        
                            <div class="flex items-center gap-3">
                                <p-button 
                                    label="Duyệt" 
                                    icon="pi pi-check" 
                                    severity="success"
                                    [rounded]="true"
                                    [disabled]="!selectedRequests || selectedRequests.length === 0 || processing()"
                                    (click)="confirmApproveMultiple()"
                                    [title]="'Duyệt ' + (selectedRequests.length || 0) + ' đơn đã chọn'"
                                />
                                <p-button 
                                    label="Từ chối" 
                                    icon="pi pi-times" 
                                    severity="danger"
                                    [rounded]="true"
                                    [disabled]="!selectedRequests || selectedRequests.length === 0 || processing()"
                                    (click)="openRejectMultipleDialog()"
                                    [title]="'Từ chối ' + (selectedRequests.length || 0) + ' đơn đã chọn'"
                                />
                            </div>
                             <div class="flex items-center gap-3">
                                <p-iconfield>
                                    <p-inputicon styleClass="pi pi-search" />
                                    <input 
                                        pInputText 
                                        type="text" 
                                        [(ngModel)]="searchTextPending"
                                        (input)="onSearchChangePending()"
                                        placeholder="Tìm kiếm..." 
                                    />
                                </p-iconfield>
                                <p-button 
                                    icon="pi pi-refresh" 
                                    [text]="true"
                                    [rounded]="true"
                                    (click)="loadPendingRequests()"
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
                                        <th style="min-width: 8rem">Mã NV</th>
                                        <th style="min-width: 12rem">Nhân viên</th>
                                        <th style="min-width: 10rem">Loại phép</th>
                                        <th style="min-width: 9rem">Từ ngày</th>
                                        <th style="min-width: 9rem">Đến ngày</th>
                                        <th style="min-width: 7rem">Số ngày</th>
                                        <th style="min-width: 15rem">Lý do</th>
                                        <th style="min-width: 10rem">Thao tác</th>
                                    </tr>
                                </ng-template>

                                <ng-template #body let-request>
                                    <tr [ngClass]="{'bg-blue-50 dark:bg-blue-900/20': request.status === 'Pending'}">
                                        <td style="width: 3rem">
                                            <p-tableCheckbox [value]="request" />
                                        </td>
                                        <td>{{ request.employeeId || '-' }}</td>
                                        <td>
                                            <div class="flex flex-col">
                                                <span class="font-medium">{{ request.employeeFullName || request.userFullName || '-' }}</span>
                                                <span class="text-sm text-surface-500" *ngIf="request.employeeEmail || request.userEmail">{{ request.employeeEmail || request.userEmail }}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div class="flex items-center gap-2">
                                                <i class="pi pi-calendar text-primary text-sm"></i>
                                                <span class="font-medium">{{ request.leaveType }}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span class="font-medium">{{ formatDate(request.fromDate) }}</span>
                                        </td>
                                        <td>
                                            <span class="font-medium">{{ formatDate(request.toDate) }}</span>
                                        </td>
                                        <td>
                                            <span class="font-semibold text-primary">{{ calculateDays(request.fromDate, request.toDate) }}</span>
                                            <span class="text-sm text-surface-500"> ngày</span>
                                        </td>
                                        <td>
                                            <span class="text-sm text-surface-700">{{ request.reason || '-' }}</span>
                                        </td>
                                        <td>
                                            <div class="flex gap-1 flex-wrap">
                                                <p-button 
                                                    icon="pi pi-check" 
                                                    severity="success"
                                                    [rounded]="true"
                                                    [outlined]="true"
                                                    [title]="'Duyệt đơn'"
                                                    (click)="confirmApprove(request)"
                                                    [disabled]="processing()"
                                                    size="small"
                                                />
                                                <p-button 
                                                    icon="pi pi-times" 
                                                    severity="danger" 
                                                    [rounded]="true"
                                                    [outlined]="true"
                                                    [title]="'Từ chối đơn'"
                                                    (click)="openRejectDialog(request)"
                                                    [disabled]="processing()"
                                                    size="small"
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                </ng-template>

                                <ng-template #emptymessage>
                                    <tr>
                                        <td colspan="9" class="text-center py-8">
                                            <div class="flex flex-col items-center gap-4">
                                                <i class="pi pi-inbox text-6xl text-surface-400"></i>
                                                <span class="text-lg text-surface-500">Không có đơn nghỉ phép chờ duyệt</span>
                                            </div>
                                        </td>
                                    </tr>
                                </ng-template>
                            </p-table>
                        </div>
                    </p-tabpanel>
                </p-tabpanels>
            </p-tabs>
        </div>

        <!-- Reject Dialog (Single) -->
        <p-dialog 
            [(visible)]="rejectDialog" 
            [style]="{ width: '500px' }" 
            [header]="'Từ chối đơn nghỉ phép'" 
            [modal]="true"
            [closable]="true"
        >
            <ng-template #content>
                <div *ngIf="selectedRequest" class="flex flex-col gap-4">
                    <div class="p-4 bg-surface-100 dark:bg-surface-800 rounded">
                        <p class="font-semibold mb-2">Thông tin đơn nghỉ phép:</p>
                        <div class="text-sm space-y-1">
                            <p><strong>Nhân viên:</strong> {{ selectedRequest.employeeFullName || selectedRequest.userFullName }}</p>
                            <p><strong>Loại phép:</strong> {{ selectedRequest.leaveType }}</p>
                            <p><strong>Thời gian:</strong> {{ formatDate(selectedRequest.fromDate) }} - {{ formatDate(selectedRequest.toDate) }}</p>
                        </div>
                    </div>

                    <div class="flex flex-col gap-2">
                        <label for="rejectReason" class="block font-bold mb-2">
                            Lý do từ chối <span class="text-red-500">*</span>
                        </label>
                        <textarea
                            id="rejectReason"
                            pTextarea
                            [(ngModel)]="rejectReason"
                            rows="5"
                            placeholder="Nhập lý do từ chối đơn nghỉ phép..."
                            required
                        ></textarea>
                        <small class="text-red-500" *ngIf="submitted && !rejectReason">
                            Lý do từ chối là bắt buộc.
                        </small>
                    </div>
                </div>
            </ng-template>

            <ng-template #footer>
                <p-button 
                    label="Hủy" 
                    icon="pi pi-times" 
                    text 
                    (click)="closeRejectDialog()" 
                />
                <p-button 
                    label="Từ chối" 
                    icon="pi pi-times" 
                    severity="danger"
                    (onClick)="confirmReject()"
                    [loading]="processing()"
                />
            </ng-template>
        </p-dialog>

        <!-- Reject Multiple Dialog -->
        <p-dialog 
            [(visible)]="rejectMultipleDialog" 
            [style]="{ width: '600px' }" 
            [header]="'Từ chối nhiều đơn nghỉ phép'" 
            [modal]="true"
            [closable]="true"
        >
            <ng-template #content>
                <div class="flex flex-col gap-4">
                    <div class="p-4 bg-surface-100 dark:bg-surface-800 rounded">
                        <p class="font-semibold mb-2">Số lượng đơn sẽ bị từ chối: <strong>{{ selectedRequests.length || 0 }}</strong></p>
                        <div class="text-sm space-y-1 mt-2">
                            <p class="font-medium">Danh sách đơn:</p>
                            <ul class="list-disc list-inside space-y-1 max-h-40 overflow-y-auto">
                                <li *ngFor="let req of selectedRequests">
                                    {{ req.employeeFullName || req.userFullName }} - {{ req.leaveType }} ({{ formatDate(req.fromDate) }} - {{ formatDate(req.toDate) }})
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div class="flex flex-col gap-2">
                        <label for="rejectReasonMultiple" class="block font-bold mb-2">
                            Lý do từ chối <span class="text-red-500">*</span>
                            <small class="text-surface-500 font-normal">(Áp dụng cho tất cả các đơn đã chọn)</small>
                        </label>
                        <textarea
                            id="rejectReasonMultiple"
                            pTextarea
                            [(ngModel)]="rejectReasonMultiple"
                            rows="5"
                            placeholder="Nhập lý do từ chối đơn nghỉ phép..."
                            required
                        ></textarea>
                        <small class="text-red-500" *ngIf="submittedMultiple && !rejectReasonMultiple">
                            Lý do từ chối là bắt buộc.
                        </small>
                    </div>
                </div>
            </ng-template>

            <ng-template #footer>
                <p-button 
                    label="Hủy" 
                    icon="pi pi-times" 
                    text 
                    (click)="closeRejectMultipleDialog()" 
                />
                <p-button 
                    label="Từ chối tất cả" 
                    icon="pi pi-times" 
                    severity="danger"
                    (onClick)="confirmRejectMultiple()"
                    [loading]="processing()"
                />
            </ng-template>
        </p-dialog>
    `,
    styles: [`
        :host ::ng-deep .p-toolbar-no-border {
            border: none !important;
            border-radius: 0 !important;
        }
    `]
})
export class AdminLeaveRequestComponent implements OnInit {
    private leaveRequestApiService = inject(LeaveRequestApiService);
    private employeeApiService = inject(EmployeeApiService);
    private messageService = inject(MessageService);
    private confirmationService = inject(ConfirmationService);
    private datePipe = inject(DatePipe);

    // Tab management
    activeTabIndex = 0; // 0: Danh sách đơn nghỉ phép, 1: Duyệt đơn

    // Tab 1: All Requests (Row Expansion)
    employeeGroups = signal<EmployeeLeaveGroup[]>([]);
    loadingAll = signal<boolean>(false);
    totalRecordsAll = signal<number>(0);
    firstAll = signal<number>(0);
    pageSizeAll = 10;
    currentPageAll = 0;
    expandedRows: ExpandedRows = {};
    filterStatus: string | null = null;
    filterMonthYear: Date = new Date(); // Mặc định tháng/năm hiện tại
    filterEmployeeId: number | null = null; // null = Tất cả
    searchText: string = '';
    allRequestsCache: LeaveRequestResponse[] = [];
    
    // Employees for filter
    employees = signal<Employee[]>([]);
    loadingEmployees = signal<boolean>(false);
    employeeOptions: { label: string; value: number | null }[] = [];

    // Tab 2: Pending Requests
    requests = signal<LeaveRequestResponse[]>([]);
    loading = signal<boolean>(false);
    processing = signal<boolean>(false);
    totalRecords = signal<number>(0);
    first = signal<number>(0);
    pageSize = 10;
    currentPage = 0;
    searchTextPending: string = '';
    originalRequests: LeaveRequestResponse[] = [];
    selectedRequests: LeaveRequestResponse[] = [];
    
    // Reject Dialog (Single)
    rejectDialog = false;
    selectedRequest: LeaveRequestResponse | null = null;
    rejectReason: string = '';
    submitted = false;

    // Reject Dialog (Multiple)
    rejectMultipleDialog = false;
    rejectReasonMultiple: string = '';
    submittedMultiple = false;

    // Status options
    statusOptions = [
        { label: 'Tất cả', value: null },
        { label: 'Chờ duyệt', value: 'Pending' },
        { label: 'Đã duyệt', value: 'Approved' },   
        { label: 'Từ chối', value: 'Rejected' },
        { label: 'Đã hủy', value: 'Cancelled' }
    ];

    async ngOnInit() {
        await this.loadEmployees();
        await Promise.all([
            this.loadAllRequests(),
            this.loadPendingRequests()
        ]);
    }

    async loadEmployees() {
        this.loadingEmployees.set(true);
        try {
            const response = await this.employeeApiService.getMyDepartmentEmployeesAsync(0, 1000);
            const employeesList = response.content || [];
            this.employees.set(employeesList);
            
            // Tạo options cho dropdown: "Tất cả" + danh sách nhân viên
            this.employeeOptions = [
                { label: 'Tất cả', value: null },
                ...employeesList
                    .filter(emp => emp.employeeId != null) // Chỉ lấy nhân viên có employeeId
                    .map(emp => {
                        const empId = typeof emp.employeeId === 'string' 
                            ? parseInt(emp.employeeId) 
                            : (emp.employeeId as number);
                        return {
                            label: `${emp.fullName}${emp.employeeId ? ` (${emp.employeeId})` : ''}`,
                            value: empId
                        };
                    })
            ];
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải danh sách nhân viên',
                life: 5000
            });
        } finally {
            this.loadingEmployees.set(false);
        }
    }

    // ========== Tab 1: All Requests ==========

    async loadAllRequests() {
        this.loadingAll.set(true);
        try {
            // Đảm bảo filterMonthYear luôn có giá trị (mặc định tháng/năm hiện tại)
            if (!this.filterMonthYear) {
                this.filterMonthYear = new Date();
            }
            
            const month = this.filterMonthYear.getMonth() + 1;
            const year = this.filterMonthYear.getFullYear();
            const employeeId = this.filterEmployeeId || undefined;
            const status = this.filterStatus || undefined;

            const response = await this.leaveRequestApiService.getAllLeaveRequestsAsync(
                this.currentPageAll,
                this.pageSizeAll,
                status,
                employeeId,
                undefined,
                month,
                year
            );

            this.allRequestsCache = response.content || [];
            this.totalRecordsAll.set(response.totalElements || 0);
            this.groupRequestsByEmployee(this.allRequestsCache);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải danh sách đơn nghỉ phép',
                life: 5000
            });
        } finally {
            this.loadingAll.set(false);
        }
    }

    groupRequestsByEmployee(requests: LeaveRequestResponse[]) {
        const groupsMap = new Map<string, EmployeeLeaveGroup>();

        requests.forEach(request => {
            // Use employeeId as primary key, fallback to userId, email or fullName if employeeId is not available
            const key = request.employeeId 
                ? `employee_${request.employeeId}` 
                : request.userId 
                    ? `user_${request.userId}` 
                : (request.employeeEmail || request.userEmail)
                    ? `email_${request.employeeEmail || request.userEmail}` 
                    : `name_${request.employeeFullName || request.userFullName || 'unknown'}`;

            if (!groupsMap.has(key)) {
                groupsMap.set(key, {
            key: key,
            employeeId: request.employeeId || 'N/A',
            userFullName: request.employeeFullName || request.userFullName || 'N/A',
            userEmail: request.employeeEmail || request.userEmail || '',
            userId: request.userId,
            requests: []
        });
            }

            groupsMap.get(key)!.requests.push(request);
        });

        const groups = Array.from(groupsMap.values());
        this.employeeGroups.set(groups);
    }

    onFilterChange() {
        this.currentPageAll = 0;
        this.firstAll.set(0);
        this.loadAllRequests();
    }

    onPageChangeAll(event: any) {
        this.currentPageAll = event.page;
        this.firstAll.set(event.first);
        this.pageSizeAll = event.rows;
        this.loadAllRequests();
    }

    onSearchChange() {
        if (!this.searchText.trim()) {
            this.groupRequestsByEmployee(this.allRequestsCache);
            return;
        }

        const search = this.searchText.toLowerCase().trim();
        const filtered = this.allRequestsCache.filter(request => {
            const employeeFullName = (request.employeeFullName || request.userFullName || '').toLowerCase();
            const employeeEmail = (request.employeeEmail || request.userEmail || '').toLowerCase();
            const leaveType = (request.leaveType || '').toLowerCase();
            const reason = (request.reason || '').toLowerCase();
            const employeeId = String(request.employeeId || '').toLowerCase();

            return employeeFullName.includes(search) ||
                   employeeEmail.includes(search) ||
                   leaveType.includes(search) ||
                   reason.includes(search) ||
                   employeeId.includes(search);
        });

        this.groupRequestsByEmployee(filtered);
    }

    getUniqueStatuses(requests: LeaveRequestResponse[]): string[] {
        const statuses = new Set<string>();
        requests.forEach(req => {
            if (req.status) {
                statuses.add(req.status.toUpperCase());
            }
        });
        return Array.from(statuses);
    }

    getStatusCount(requests: LeaveRequestResponse[], status: string): number {
        return requests.filter(req => req.status?.toUpperCase() === status.toUpperCase()).length;
    }

    // ========== Tab 2: Pending Requests ==========

    async loadPendingRequests() {
        this.loading.set(true);
        try {
            const response: PaginatedResponse<LeaveRequestResponse> = await this.leaveRequestApiService.getPendingLeaveRequestsAsync(
                this.currentPage,
                this.pageSize
            );
            
            this.requests.set(response.content || []);
            this.originalRequests = response.content || [];
            this.totalRecords.set(response.totalElements || 0);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể tải danh sách đơn nghỉ phép chờ duyệt',
                life: 5000
            });
        } finally {
            this.loading.set(false);
        }
    }

    onPageChange(event: any) {
        this.currentPage = event.page;
        this.first.set(event.first);
        this.pageSize = event.rows;
        this.selectedRequests = []; // Clear selection when page changes
        this.loadPendingRequests();
    }

    onSearchChangePending() {
        const search = this.searchTextPending.toLowerCase().trim();
        if (!search) {
            this.requests.set(this.originalRequests);
            return;
        }

        const filtered = this.originalRequests.filter(request => {
            const leaveType = (request.leaveType || '').toLowerCase();
            const reason = (request.reason || '').toLowerCase();
            const employeeFullName = (request.employeeFullName || request.userFullName || '').toLowerCase();
            const employeeEmail = (request.employeeEmail || request.userEmail || '').toLowerCase();
            const fromDate = this.formatDate(request.fromDate).toLowerCase();
            const toDate = this.formatDate(request.toDate).toLowerCase();
            const employeeId = String(request.employeeId || '').toLowerCase();

            return leaveType.includes(search) ||
                   reason.includes(search) ||
                   employeeFullName.includes(search) ||
                   employeeEmail.includes(search) ||
                   fromDate.includes(search) ||
                   toDate.includes(search) ||
                   employeeId.includes(search);
        });

        this.requests.set(filtered);
    }

    confirmApprove(request: LeaveRequestResponse) {
        this.confirmationService.confirm({
            message: `Bạn có chắc chắn muốn duyệt đơn nghỉ phép của ${request.employeeFullName || request.userFullName || 'nhân viên này'} không?`,
            header: 'Xác nhận duyệt đơn',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-success',
            accept: () => {
                this.approveRequest(request.requestId);
            }
        });
    }

    async approveRequest(requestId: number) {
        this.processing.set(true);
        try {
            await this.leaveRequestApiService.approveLeaveRequestAsync(requestId);
            
            this.messageService.add({
                severity: 'success',
                summary: 'Thành công',
                detail: 'Duyệt đơn nghỉ phép thành công!',
                life: 3000
            });

            await Promise.all([
                this.loadPendingRequests(),
                this.loadAllRequests()
            ]);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể duyệt đơn nghỉ phép',
                life: 5000
            });
        } finally {
            this.processing.set(false);
        }
    }

    confirmApproveMultiple() {
        if (!this.selectedRequests || this.selectedRequests.length === 0) {
            return;
        }

        const count = this.selectedRequests.length;
        this.confirmationService.confirm({
            message: `Bạn có chắc chắn muốn duyệt ${count} đơn nghỉ phép đã chọn không?`,
            header: 'Xác nhận duyệt nhiều đơn',
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-success',
            accept: () => {
                this.approveMultipleRequests();
            }
        });
    }

    async approveMultipleRequests() {
        if (!this.selectedRequests || this.selectedRequests.length === 0) {
            return;
        }

        this.processing.set(true);
        const requestIds = this.selectedRequests.map(req => req.requestId);
        let successCount = 0;
        let errorCount = 0;
        const errors: string[] = [];

        try {
            // Process all requests sequentially
            for (const requestId of requestIds) {
                try {
                    await this.leaveRequestApiService.approveLeaveRequestAsync(requestId);
                    successCount++;
                } catch (error: any) {
                    errorCount++;
                    errors.push(`Đơn #${requestId}: ${error.message || 'Lỗi không xác định'}`);
                }
            }

            // Show summary message
            if (successCount > 0 && errorCount === 0) {
                this.messageService.add({
                    severity: 'success',
                    summary: 'Thành công',
                    detail: `Đã duyệt thành công ${successCount} đơn nghỉ phép!`,
                    life: 5000
                });
            } else if (successCount > 0 && errorCount > 0) {
                this.messageService.add({
                    severity: 'warn',
                    summary: 'Thành công một phần',
                    detail: `Đã duyệt ${successCount} đơn, ${errorCount} đơn gặp lỗi.`,
                    life: 5000
                });
                // Show detailed errors
                errors.forEach(error => {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Lỗi',
                        detail: error,
                        life: 5000
                    });
                });
            } else {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Lỗi',
                    detail: `Không thể duyệt ${errorCount} đơn nghỉ phép.`,
                    life: 5000
                });
                errors.forEach(error => {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Lỗi',
                        detail: error,
                        life: 5000
                    });
                });
            }

            // Clear selection and reload data
            this.selectedRequests = [];
            await Promise.all([
                this.loadPendingRequests(),
                this.loadAllRequests()
            ]);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể xử lý yêu cầu',
                life: 5000
            });
        } finally {
            this.processing.set(false);
        }
    }

    openRejectMultipleDialog() {
        if (!this.selectedRequests || this.selectedRequests.length === 0) {
            return;
        }
        this.rejectReasonMultiple = '';
        this.submittedMultiple = false;
        this.rejectMultipleDialog = true;
    }

    closeRejectMultipleDialog() {
        this.rejectMultipleDialog = false;
        this.rejectReasonMultiple = '';
        this.submittedMultiple = false;
    }

    async confirmRejectMultiple() {
        if (!this.selectedRequests || this.selectedRequests.length === 0) {
            return;
        }

        this.submittedMultiple = true;
        if (!this.rejectReasonMultiple.trim()) {
            return;
        }

        await this.rejectMultipleRequests();
    }

    async rejectMultipleRequests() {
        if (!this.selectedRequests || this.selectedRequests.length === 0) {
            return;
        }

        this.processing.set(true);
        const requestIds = this.selectedRequests.map(req => req.requestId);
        const rejectReason = this.rejectReasonMultiple.trim();
        let successCount = 0;
        let errorCount = 0;
        const errors: string[] = [];

        try {
            const rejectRequest: RejectLeaveRequestRequest = {
                rejectReason: rejectReason
            };

            // Process all requests sequentially
            for (const requestId of requestIds) {
                try {
                    await this.leaveRequestApiService.rejectLeaveRequestAsync(requestId, rejectRequest);
                    successCount++;
                } catch (error: any) {
                    errorCount++;
                    errors.push(`Đơn #${requestId}: ${error.message || 'Lỗi không xác định'}`);
                }
            }

            // Show summary message
            if (successCount > 0 && errorCount === 0) {
                this.messageService.add({
                    severity: 'success',
                    summary: 'Thành công',
                    detail: `Đã từ chối thành công ${successCount} đơn nghỉ phép!`,
                    life: 5000
                });
            } else if (successCount > 0 && errorCount > 0) {
                this.messageService.add({
                    severity: 'warn',
                    summary: 'Thành công một phần',
                    detail: `Đã từ chối ${successCount} đơn, ${errorCount} đơn gặp lỗi.`,
                    life: 5000
                });
                // Show detailed errors
                errors.forEach(error => {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Lỗi',
                        detail: error,
                        life: 5000
                    });
                });
            } else {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Lỗi',
                    detail: `Không thể từ chối ${errorCount} đơn nghỉ phép.`,
                    life: 5000
                });
                errors.forEach(error => {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Lỗi',
                        detail: error,
                        life: 5000
                    });
                });
            }

            // Clear selection and reload data
            this.selectedRequests = [];
            this.closeRejectMultipleDialog();
            await Promise.all([
                this.loadPendingRequests(),
                this.loadAllRequests()
            ]);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể xử lý yêu cầu',
                life: 5000
            });
        } finally {
            this.processing.set(false);
        }
    }

    openRejectDialog(request: LeaveRequestResponse) {
        this.selectedRequest = request;
        this.rejectReason = '';
        this.submitted = false;
        this.rejectDialog = true;
    }

    closeRejectDialog() {
        this.rejectDialog = false;
        this.selectedRequest = null;
        this.rejectReason = '';
        this.submitted = false;
    }

    async confirmReject() {
        if (!this.selectedRequest) return;

        this.submitted = true;
        if (!this.rejectReason.trim()) {
            return;
        }

        this.processing.set(true);
        try {
            const request: RejectLeaveRequestRequest = {
                rejectReason: this.rejectReason.trim()
            };

            await this.leaveRequestApiService.rejectLeaveRequestAsync(this.selectedRequest.requestId, request);
            
            this.messageService.add({
                severity: 'success',
                summary: 'Thành công',
                detail: 'Từ chối đơn nghỉ phép thành công!',
                life: 3000
            });

            this.closeRejectDialog();
            await Promise.all([
                this.loadPendingRequests(),
                this.loadAllRequests()
            ]);
        } catch (error: any) {
            this.messageService.add({
                severity: 'error',
                summary: 'Lỗi',
                detail: error.message || 'Không thể từ chối đơn nghỉ phép',
                life: 5000
            });
        } finally {
            this.processing.set(false);
        }
    }

    // ========== Helper Methods ==========

    formatDate(date: string | Date | null | undefined): string {
        if (!date) return '-';
        return this.datePipe.transform(date, 'dd/MM/yyyy') || '-';
    }

    formatDateTime(date: string | Date | null | undefined): string {
        if (!date) return '-';
        return this.datePipe.transform(date, 'dd/MM/yyyy HH:mm') || '-';
    }

    calculateDays(fromDate: string | Date, toDate: string | Date): number {
        if (!fromDate || !toDate) return 0;
        
        const from = fromDate instanceof Date ? fromDate : new Date(fromDate);
        const to = toDate instanceof Date ? toDate : new Date(toDate);
        
        from.setHours(0, 0, 0, 0);
        to.setHours(0, 0, 0, 0);
        
        const diffTime = to.getTime() - from.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
        
        return diffDays > 0 ? diffDays : 0;
    }

    getStatusLabel(status?: string | null): string {
        if (!status) return 'Chưa xác định';
        switch (status.toUpperCase()) {
            case LeaveRequestStatus.PENDING.toUpperCase():
                return 'Chờ duyệt';
            case LeaveRequestStatus.APPROVED.toUpperCase():
                return 'Đã duyệt';
            case LeaveRequestStatus.REJECTED.toUpperCase():
                return 'Từ chối';
            case LeaveRequestStatus.CANCELLED.toUpperCase():
                return 'Đã hủy';
            default:
                return status;
        }
    }

    getStatusSeverity(status?: string | null): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | null | undefined {
        if (!status) return null;
        switch (status.toUpperCase()) {
            case LeaveRequestStatus.PENDING.toUpperCase():
                return 'warn';
            case LeaveRequestStatus.APPROVED.toUpperCase():
                return 'success';
            case LeaveRequestStatus.REJECTED.toUpperCase():
                return 'danger';
            case LeaveRequestStatus.CANCELLED.toUpperCase():
                return 'secondary';
            default:
                return null;
        }
    }
}
