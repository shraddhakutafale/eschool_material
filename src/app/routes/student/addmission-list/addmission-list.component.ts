import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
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
import { ViewStudentComponent } from '../view-student/view-student.component';
import { ViewPaymentReceiptComponent } from '../view-payment-receipt/view-payment-receipt.component';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatProgressBar } from '@angular/material/progress-bar';
import { SelectionModel } from '@angular/cdk/collections';
import { StudentService } from '../student.service';
import { InstallmentComponent } from '../installment/installment.component';
import { PaymentComponent } from '../payment/payment.component';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';
import { CourseService } from 'app/routes/course/course.service';
import { CourseShiftComponent } from 'app/routes/course/course-shift/course-shift.component';
@Component({
  selector: 'app-addmission-list',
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
  templateUrl: './addmission-list.component.html',
  styleUrl: './addmission-list.component.scss',
})
export class AddmissionListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastservice = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly studentService = inject(StudentService);
  private readonly businessContext = inject(BusinessContextService);
  private readonly authService = inject(AuthService);
  private readonly courseService = inject(CourseService);




  displayedColumns: string[] = [
    'select',
    'firstName',
    'lastName',
    'selectedCourses', // Added courses column
    'mobileNo',
    'outstandingAmount',
    'paidAmount',
    'balanceAmount',
    'shift',
    'action',
  ];

  academicYears: string[] = [];
  selectedAcademicYear = '';
  businessId = 0;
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
  courses: any[] = [];
  errorMessage = '';




     ngOnInit() {
        this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;

        this.generateAcademicYears(2000);
        this.setSelectedAcademicYear();
        // Load courses first, then load students to ensure course mapping works
        this.getAllCourses().then(() => {
        this.loadList();
        });
    });
  }


getAllCourses(): Promise<void> {
  this.isLoading = true;
  return new Promise<void>((resolve, reject) => {
    this.courseService.getAll().subscribe(
      (data) => {
        console.log('All Courses:', data);
        this.courses = data.data.filter((course: any) => course.itemTypeId == 1);
        this.isLoading = false;
        resolve();
      },
      error => {
        this.errorMessage = 'Failed to load courses';
        this.isLoading = false;
        resolve(); // Still resolve to continue loading students even if courses fail
      }
    );
  });
}

  generateAcademicYears(startYear: number): void {
    const currentYear = new Date().getFullYear();
    let year = startYear;

    // Loop through the years to generate academic years
    while (year <= currentYear) {
      const nextYear = year + 1;
      const academicYear = `${year}-${nextYear}`;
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
    page: this.page + 1,
    perPage: this.pageSize,
    sortField: this.sortField,
    sortOrder: this.sortOrder,
    search: this.searchTerm,
    filter: this.filter,
    businessId: parseInt(this.businessId as any, 10) || 0
  };

  this.studentService.getAllStudentAddmissionPaging(params).subscribe(res => {
    const processedData = res.data.map(student => {
      // ✅ Avoid shared reference for shifts
      student.shifts = student.shifts ? [...student.shifts] : [];

      return student;
    });

    console.log(
      'Processed student data with itemName:',
      processedData.map(s => ({ name: s.firstName, itemName: s.itemName }))
    );

    this.dataSource.data = processedData;
    this.totalRecords = res.pagination.totalItems;
    this.page = res.pagination.currentPage - 1;
    this.pageSize = res.pagination.perPage;
    this.isLoading = false;
  });
}




assignShift(student: any) {
  const dialogRef = this.dialog.originalOpen(CourseShiftComponent, {
    width: '600px',
    data: student
  });

  dialogRef.afterClosed().subscribe((result) => {
    console.log('Assign Shift dialog closed');

    if (result?.assignedShifts?.length) {
      student.shifts = result.assignedShifts;

      // 👇 If shiftId and its time exists, patch it
      const selectedShift = result.shiftDetails?.[0]; // or however your data returns it
      if (selectedShift?.startTime && selectedShift?.endTime) {
        student.inTime = selectedShift.startTime;
        student.outTime = selectedShift.endTime;
        student.shiftId = selectedShift.shiftId;
      }

      // Update UI
      this.dataSource.data = [...this.dataSource.data];
    } else {
      this.loadList(); // fallback
    }
  });
}



    add() {
    this.router.navigate(['course/add-course']); // Change '/add-product' to the correct route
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

  pay(record: any) {
    console.log(record);
    const dialogRef = this.dialog.originalOpen(PaymentComponent,
      {
        width: '800px',
        data: record
      }
    );

    dialogRef.afterClosed().subscribe(() => {
      this.loadList();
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
      this.loadList();
    });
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
}
