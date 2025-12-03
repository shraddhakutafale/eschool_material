import { SelectionModel } from '@angular/cdk/collections';
import { CommonModule } from '@angular/common';
import { Component, ElementRef, Inject, inject, OnInit, Renderer2, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { CropperComponent, PageHeaderComponent } from '@shared';
import { StaffAttendanceService } from 'app/routes/staff/staff-attendance.service';
import { StaffService } from 'app/routes/staff/staff.service';
import { ToastrService } from 'ngx-toastr';
import { InstallmentComponent } from '../installment/installment.component';
import { PaymentComponent } from '../payment/payment.component';

import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { environment } from '@env/environment';
import { CourseService } from 'app/routes/course/course.service';
import { LeadService } from 'app/routes/lead/lead.service';
import { ViewStudentComponent } from '../view-student/view-student.component';
import { StudentAttendanceService } from '../student-attendance.service';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { AuthService } from '@core';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-student-attendance',
  imports: [CommonModule,
        FormsModule,
        MatButtonModule,
        MatCheckboxModule,
        MatRadioModule,
        MatIconModule,
        MtxGridModule,
        PageHeaderComponent,
        MatPaginatorModule,
        MatSlideToggleModule,
        MatCardModule,
        MatSelectModule,
        MatTableModule,
        MatProgressBar,
        MatFormFieldModule,
        MatInputModule,],
  templateUrl: './student-attendance.component.html',
  styleUrl: './student-attendance.component.scss'
})
export class StudentAttendanceComponent implements OnInit {

  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastService = inject(ToastrService);
  private readonly router = inject(Router);
      private readonly courseService = inject(CourseService);
        private readonly authService = inject(AuthService);


  private readonly studentAttendanceService = inject(StudentAttendanceService);

  displayedColumns: string[] = [
    'select',
    'generalRegisterNo',
    'studentCode',
    'firstName',
    'lastName',
    'mobileNo',
    'admissionDate',
    'inTime',
    'outTime',
    'status',
    'action'
  ];

  academicYears: string[] = [];
  selectedAcademicYear = '';
  courses = [];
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
  errorMessage = '';
    businessId = 0;
    businessSub!: Subscription;



  ngOnInit() {
        this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;

    this.generateAcademicYears(2000);
    this.setSelectedAcademicYear();
    this.loadStudentList();
              this.getAllCourses(); // 👈 call here

    this.isLoading = false;
        });

  }



getAllCourses() {
  this.isLoading = true;
  this.courseService.getAll().subscribe(
    (data) => {
      console.log('All Courses:', data);
      this.courses = data.data.filter((course: any) => course.itemTypeId ==1);
      this.isLoading = false;
    },
    error => {
      this.errorMessage = 'Failed to load courses';
      this.isLoading = false;
    }
  );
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
loadStudentList() {
  this.isLoading = true;

  const today = new Date().toISOString().split('T')[0];

  const params = {
    page: this.page + 1,
    perPage: this.pageSize,
    sortField: this.sortField,
    sortOrder: this.sortOrder,
    search: this.searchTerm,
    filter: {
      ...this.filter,
      attendanceDate: today
    },
          businessId: parseInt(this.businessId as any, 10) || 0

  };

  this.studentAttendanceService.getAllStudentPaging(params).subscribe((res) => {
    const allData = res.data;

    const uniqueData = this.removeDuplicates(allData, 'studentId').map(row => ({
      ...row,
      isMarkedPresent: row.present == 1
    }));

    this.dataSource.data = uniqueData;
    this.totalRecords = res.pagination.totalItems;
    this.page = res.pagination.currentPage - 1;
    this.pageSize = res.pagination.perPage;
    this.isLoading = false;
  });
}

removeDuplicates(data: any[], key: string): any[] {
  const seen = new Set();
  return data.filter(item => {
    const val = item[key];
    if (seen.has(val)) {
      return false;
    } else {
      seen.add(val);
      return true;
    }
  });
}

  filterSearch() {
    this.loadStudentList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadStudentList();
  }

  add() {
    this.router.navigate(['student/add-student']); // Change '/add-product' to the correct route
  }

  filters() {
    this.showFields = !this.showFields;  // Toggle the visibility of fields when the button is clicked
  }

  edit(record: any) {
    console.log(record);
    this.router.navigate(['/student/add-student', record.studentId], {
      state: { student: record },
    });
  }




  view(value: any) {
    const dialogRef = this.dialog.originalOpen(ViewStudentComponent, {
      width: '600px',
      data: value,  // Pass student details to the View component
    });

    dialogRef.afterClosed().subscribe(() => {
      console.log('View dialog closed');
    });
  }

  delete(value: any) {
    this.studentAttendanceService.deletestudent(value).subscribe((res) => {
      if (res.status) {
        this.toastService.success('Student deleted successfully');

        // Filter out the deleted Student from the list
        this.dataSource.data = this.dataSource.data.filter(student => student.studentId !== value.studentId);

      } else {
        this.toastService.error('Failed to delete Student');
      }
    });
  }

  changeSelect(e: any) {
    console.log(e);
  }

  changeSort(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadStudentList();
  }

  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadStudentList();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadStudentList();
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
    this.loadStudentList();
  }


updateStudentAttendance(row: any) {
  const today = new Date().toISOString().split('T')[0]; // 👈 format: YYYY-MM-DD
  const present = row.isMarkedPresent ? 1 : 0;
  const status = present === 1 ? 'Present' : 'Absent';

  const formData = [{
    studentId: row.studentId,
    attendanceDate: today,
    inTime: row.inTime || '',
    outTime: row.outTime || '',
    deviceId: row.deviceId || '',
    status,
    present
  }];

  console.log('Sending update:', formData);

  this.studentAttendanceService.updatestudent(formData).subscribe({
    next: (res: any) => {
      console.log('Response:', res);
      if (res.status) {
        const updated = res.updatedRecords?.find((r: any) => r.studentId === row.studentId);
        if (updated) {
          row.attendanceId = updated.attendanceId;
          row.present = updated.present;
          row.status = updated.status;
        }
        this.toastService.success(`Marked as ${status}`);
        this.loadStudentList(); // 🔁 Refresh list with latest attendance
      } else {
        this.toastService.error('Update failed');
        row.isMarkedPresent = !row.isMarkedPresent;
      }
    },
    error: () => {
      this.toastService.error('Server error');
      row.isMarkedPresent = !row.isMarkedPresent;
    }
  });
}

}
