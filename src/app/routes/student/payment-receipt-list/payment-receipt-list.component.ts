import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { PageHeaderComponent } from '@shared';
import { ToastrService } from 'ngx-toastr';
import { StudentService } from '../student.service';
import { ViewStudentComponent } from '../view-student/view-student.component';
import { ViewPaymentReceiptComponent } from '../view-payment-receipt/view-payment-receipt.component';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatProgressBar } from '@angular/material/progress-bar';
import { SelectionModel } from '@angular/cdk/collections';
import { SumAmountPipe } from '@shared/pipes/sum-amount.pipe';
import { PaymentComponent } from '../payment/payment.component';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';

@Component({
  selector: 'app-payment-receipt-list',
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatRadioModule,
    MatIconModule,
    MtxGridModule,
    PageHeaderComponent,
    MatPaginatorModule,
    MatCardModule,
    MatSelectModule,
    MatTableModule,
    MatProgressBar
  ],
  templateUrl: './payment-receipt-list.component.html',
  styleUrl: './payment-receipt-list.component.scss',
})
export class PaymentReceiptListComponent {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastservice = inject(ToastrService);
  private readonly router = inject(Router);

  private readonly studentService = inject(StudentService);
    private readonly businessContext = inject(BusinessContextService);
        private readonly authService = inject(AuthService);
    


  displayedColumns: string[] = [
    'select',
    'studentName',
    'mobileNo',
    'paidAmound',
    'label',
    'paymentDate',
    'dueDate',
    'paymentMode',
    'transactionNo',
    'status',
    'action',
  ];

  academicYears: string[] = [];
  selectedAcademicYear: string = '';
  businessId: number = 0;
  businessSub!: Subscription;
  dataSource = new MatTableDataSource<any>([]);
  selection = new SelectionModel<any>(true, []);
  isLoading = true;
  totalRecords = 0;
  pageSize = 10;
  page = 0;
  sortField = 'student_mst.studentId';
  sortOrder = 'desc';
  searchTerm = '';
  filter: any = {};
  showFields = false;


  ngOnInit() {
    this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
   
        this.generateAcademicYears(2000);
        this.setSelectedAcademicYear();
        this.loadList();
        this.isLoading = false;
 });       
   
  }

  generateAcademicYears(startYear: number): void {
    const currentYear = new Date().getFullYear();
    let year = startYear;

    // Loop through the years to generate academic years
    while (year <= currentYear) {
      let nextYear = year + 1;
      let academicYear = `${year}-${nextYear}`;
      this.academicYears.push(academicYear);
      year++;
    }
  }

  setSelectedAcademicYear(): void {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth(); // January is 0, February is 1, etc.

    let selectedYear = '';

    // If current month is May (month index 4) or later, use the current year to next year range
    if (currentMonth >= 4) {
      selectedYear = `${currentYear}-${currentYear + 1}`;
    } else {
      // If before May, use the previous year's range
      selectedYear = `${currentYear - 1}-${currentYear}`;
    }

    this.filter.academicYear = selectedYear;
  }

  loadList() {
    this.isLoading = true;
    const params = {
      page: this.page + 1, // API expects 1-based index
      perPage: this.pageSize,
      sortField: this.sortField,
      sortOrder: this.sortOrder,
      search: this.searchTerm,
      filter: this.filter,
      businessId: parseInt(this.businessId as any, 10) || 0

    };
    this.studentService.getAllStudentPaymentPaging(params).subscribe(res => {
      this.dataSource.data = res.data;
      this.totalRecords = res.pagination.totalItems;
      this.page = res.pagination.currentPage - 1;
      this.pageSize = res.pagination.perPage;
      this.isLoading = false;
    });
  }

  // Toggle row selection
  toggleRow(row: any) {
    this.selection.toggle(row);
  }

  // Select or deselect all rows
  toggleAllRows(event: any) {
    if (event) {
      this.selection.select(...this.dataSource.data);
    } else {
      this.selection.clear();
    }
  }

  // Check if all rows are selected
  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  // Check if some but not all rows are selected
  isSomeSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected > 0 && numSelected < numRows;
  }

  filterSearch() {
    this.loadList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadList();
  }

  filters() {
    this.showFields = !this.showFields; // Toggle the visibility of fields when the button is clicked
  }

  pay(row: any) {
  console.log(row);
  const sumAmount = new SumAmountPipe();
  row.totalAmount = sumAmount.transform(row.fees);

  const dialogRef = this.dialog.originalOpen(PaymentComponent, {
    width: '600px',
    data: row,
  });

  dialogRef.afterClosed().subscribe((paymentData: any) => {
    if (paymentData?.status === 'paid') {
      row.isPaid = true; // mark this row as paid
      row.paymentData = paymentData; // store data for print
    }
  });
}

printReceipt(row: any) {
  const payment = row.paymentData;

  const receiptWindow = window.open('', '_blank', 'width=600,height=700,scrollbars=no');
  if (receiptWindow) {
    receiptWindow.document.write(`
      <html>
      <head>
        <title>Payment Receipt</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; margin: 0; overflow: hidden; }
          .receipt-container { border: 1px solid #ccc; padding: 20px; width: 100%; position: relative; box-sizing: border-box; }
          .receipt-header { text-align: center; font-size: 20px; font-weight: bold; }
          .receipt-content { margin-top: 20px; }
          .receipt-content p { margin: 5px 0; }
          .date-top-right { position: absolute; top: 10px; right: 20px; font-size: 14px; font-weight: bold; }
          .print-btn { margin-top: 20px; text-align: center; }
          @media print { .print-btn { display: none; } }
        </style>
      </head>
      <body>
        <div class="receipt-container">
          <div class="date-top-right">Date: ${new Date().toLocaleDateString()}</div>
          <div class="receipt-header">Payment Receipt</div>
          <div class="receipt-content">
            <p><strong>Student Name:</strong> ${payment.firstName} ${payment.middleName || ''} ${payment.lastName}</p>
            <p><strong>Total Amount:</strong> ₹${payment.totalAmount || 0}</p>
            <p><strong>Paid Amount:</strong> ₹${payment.paidAmount || 0}</p>
            <p><strong>Due Date:</strong> ${payment.dueDate || 'N/A'}</p>
            <p><strong>Payment Method:</strong> ${payment.paymentMode}</p>
            ${payment.paymentMode === 'online' ? `<p><strong>Transaction ID:</strong> ${payment.transactionNo}</p>` : ''}
          </div>
          <div class="print-btn">
            <button onclick="window.print()">Print Receipt</button>
          </div>
        </div>
      </body>
      </html>
    `);
    receiptWindow.document.close();
  }
}


  changeSelect(e: any) {
    console.log(e);
  }

  changeSort(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadList();
  }

  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadList();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadList();
  }

  onDateRangeChange() {
    const today = new Date();
    const todayString = today.toISOString().split('T')[0]; // Get today's date in YYYY-MM-DD format

    if (this.filter.dateRange === 'last7days') {
      const last7Days = new Date();
      last7Days.setDate(today.getDate() - 7);
      this.filter.startDate = last7Days.toISOString().split('T')[0];
      this.filter.endDate = todayString;
    } else if (this.filter.dateRange === 'last30days') {
      const last30Days = new Date();
      last30Days.setDate(today.getDate() - 30);
      this.filter.startDate = last30Days.toISOString().split('T')[0];
      this.filter.endDate = todayString;
    } else if (this.filter.dateRange === 'custom') {
      this.filter.startDate = this.filter.startDate || todayString;
      this.filter.endDate = this.filter.endDate || todayString;
      // Custom date range: do nothing, user will select dates
    } else {
      this.filter.startDate = '';
      this.filter.endDate = '';
    }

    // Call method to update the data based on the selected filter
    this.loadList();
  }

  payNow(record: any): void {
    throw new Error('Method not implemented.');
  }
  generateSlip(record: any): void {
    throw new Error('Method not implemented.');
  }
}
