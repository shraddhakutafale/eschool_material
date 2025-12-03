import { SelectionModel } from '@angular/cdk/collections';
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { PageHeaderComponent } from '@shared';
import { SumAmountPipe } from '@shared/pipes/sum-amount.pipe';
import { InstallmentComponent } from 'app/routes/student/installment/installment.component';
import { PaymentComponent } from 'app/routes/student/payment/payment.component';
import { StudentService } from 'app/routes/student/student.service';
import { ToastrService } from 'ngx-toastr';
import { StaffService } from '../staff.service';
import { MatFormFieldControl, MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { StaffAttendanceService } from '../staff-attendance.service';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';
@Component({
  selector: 'app-staff-attendance',
  imports: [CommonModule,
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
      MatProgressBar,
      MatFormFieldModule,
      MatInputModule,
      MatSlideToggleModule,
      
      ],
  templateUrl: './staff-attendance.component.html',
  styleUrl: './staff-attendance.component.scss'
})
export class StaffAttendanceComponent {
private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastService = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly studentService = inject(StudentService);
  private readonly staffService=inject(StaffService);
  private readonly staffAttendanceService=inject(StaffAttendanceService);
    private readonly authService = inject(AuthService);
  

  displayedColumns: string[] = [
    'select',
    'empName',
    'empCode',
    'empCategory',
    'empDoj',
    'empDol',
    'inTime',
    'outTime',
    'status',
    'action',
  ];

  academicYears: string[] = [];
  selectedAcademicYear: string = '';

  list = new MatTableDataSource<any>([]);
  selection = new SelectionModel<any>(true, []); // multiple selection enabled
  businessId: number = 0;
  businessSub!: Subscription;
  isLoading = true;
  totalRecords = 0;
  pageSize = 10;
  page = 0;
  sortField = 'staff_mst.staffId';
  sortOrder = 'desc';
  searchTerm = '';
  filter: any = {};
  showFields = false;

  ngOnInit() {
       this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
    this.generateAcademicYears(2000);
    this.setSelectedAcademicYear();
    this.loadStaffList();
    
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
 loadStaffList() {
    this.isLoading = true;
    const params = {
      page: this.page + 1,  // API expects 1-based index
      perPage: this.pageSize,
      sortField: this.sortField,
      sortOrder: this.sortOrder,
      search: this.searchTerm,
      filter: this.filter,
      businessId: parseInt(this.businessId as any, 10) || 0

    };
    this.staffAttendanceService.getAllStaffPaging(params).subscribe((res) => {
      this.list = res.data;
      console.log(this.list);
      this.totalRecords = res.pagination.totalItems;
      this.page = res.pagination.currentPage - 1;
      this.pageSize = res.pagination.perPage;
      this.isLoading = false;
    });
  }

  // // Toggle row selection
  // toggleRow(row: any) {
  //   this.selection.toggle(row);
  // }

  // // Select or deselect all rows
  // toggleAllRows(event: any) {
  //   if (event) {
  //     this.selection.select(...this.list.data);
  //   } else {
  //     this.selection.clear();
  //   }
  // }

  // // Check if all rows are selected
  // isAllSelected(): boolean {
  //   const numSelected = this.selection.selected.length;
  //   const numRows = this.list.data?.length;
  //   return numSelected === numRows;
  // }

  // // Check if some but not all rows are selected
  // isSomeSelected(): boolean {
  //   const numSelected = this.selection.selected.length;
  //   const numRows = this.list.data?.length;
  //   return numSelected > 0 && numSelected < numRows;
  // }


  toggleAllRows(checked: boolean) {
    if (checked) {
      this.selection.select(...this.list?.data);
    } else {
      this.selection.clear();
    }
  }

  toggleRow(row: any) {
    this.selection.toggle(row);
  }

  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.list?.data?.length;
    return numSelected === numRows && numRows > 0;
  }

  isSomeSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.list?.data?.length;
    return numSelected > 0 && numSelected < numRows;
  }

  filterSearch() {
    this.loadStaffList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadStaffList();
  }

  filters() {
    this.showFields = !this.showFields; // Toggle the visibility of fields when the button is clicked
  }

  pay(record: any) {
    console.log(record)
    const dialogRef = this.dialog.originalOpen(PaymentComponent,
      {
        width: '800px',
        data: record
      }
    );

    dialogRef.afterClosed().subscribe(() => {
      this.loadStaffList();
    });

  }

  installment(record: any) {
    console.log(record);
    const dialogRef = this.dialog.originalOpen(InstallmentComponent,
      {
        width: '800px',
        data: record
      }
    );

    dialogRef.afterClosed().subscribe(() => {
      console.log('View dialog closed');
      this.loadStaffList();
    });
  }

  changeSelect(e: any) {
    console.log(e);
  }

  changeSort(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadStaffList();
  }

  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadStaffList();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadStaffList();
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
    this.loadStaffList();
  }

onToggleAttendance(row: any, isChecked: boolean): void {
  row.present = isChecked ? 1 : 0;

  this.staffAttendanceService.updateStaff([row]).subscribe({
    next: (res) => {
      this.toastService.success('Attendance updated successfully');
    },
    error: (err) => {
      this.toastService.error('Failed to update attendance');
      row.present = isChecked ? 0 : 1; // revert on failure
    }
  });
}


}
