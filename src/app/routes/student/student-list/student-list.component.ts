import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { PageHeaderComponent } from '@shared';
import { MatIconModule } from '@angular/material/icon';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatCard, MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { StudentService } from '../student.service';
import { ViewStudentComponent } from '../view-student/view-student.component';
import { MatSelectModule } from '@angular/material/select';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatProgressBar } from '@angular/material/progress-bar';
import { SelectionModel } from '@angular/cdk/collections';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';
import { CourseService } from 'app/routes/course/course.service';
import { AssignShiftComponent } from 'app/routes/course/assign-shift/assign-shift.component';
import { CourseShiftComponent } from 'app/routes/course/course-shift/course-shift.component';

@Component({
  selector: 'app-student-list',
  templateUrl: './student-list.component.html',
  styleUrls: ['./student-list.component.scss'],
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
})
export class StudentListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastservice = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly businessContext = inject(BusinessContextService);
  private readonly authService = inject(AuthService);
  private readonly courseService = inject(CourseService);


  private readonly studentService = inject(StudentService);

  displayedColumns: string[] = [
    'select',
    'generalRegisterNo',
    'studentCode',
    'firstName',
    'lastName',
    'mobileNo',
    'registeredDate',
    'courses', // Added courses column
    'action'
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
  courses = [];
  errorMessage = '';




   ngOnInit() {
        this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;

        this.generateAcademicYears(2000);
        this.setSelectedAcademicYear();
        // Load courses first, then load students to ensure course mapping works
        this.getAllCourses().then(() => {
          this.loadStudentList();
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
        console.log(this.courses);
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
  const params = {
    page: this.page + 1,  // API expects 1-based index
    perPage: this.pageSize,
    sortField: this.sortField,
    sortOrder: this.sortOrder,
    search: this.searchTerm,
    filter: this.filter,
    businessId: parseInt(this.businessId as any, 10) || 0
  };

  this.studentService.getAllStudentPaging(params).subscribe((res) => {
    console.log(res);
    // Remove duplicate students based on studentId
    const uniqueStudents = res.data.filter(
      (value, index, self) =>
        index === self.findIndex((t) => t.studentId === value.studentId)
    );

    console.log(uniqueStudents);

    // Map course IDs to course names
  // Map course IDs to course names
uniqueStudents.forEach(student => {
  let courseIds = student.selectedCourses;

  // Normalize into array of IDs
  if (!courseIds) {
    courseIds = []; // null or undefined
  } else if (typeof courseIds === 'string') {
    try {
      // Try JSON parse first
      const parsed = JSON.parse(courseIds);
      courseIds = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      // Fallback: comma-separated string
      courseIds = courseIds.split(',').map(id => id.trim());
    }
  } else if (!Array.isArray(courseIds)) {
    // Single number or object
    courseIds = [courseIds];
  }

  // Map IDs to names
  const courseNames = courseIds
    .map(courseId => {
      const course = this.courses.find(c => c.itemId == courseId);
      return course ? course.itemName : null;
    })
    .filter(name => !!name);

  // Assign to student for table display
  student.selectedCourseNames = courseNames.join(', ');
});


    this.dataSource.data = uniqueStudents;
    this.totalRecords = res.pagination.totalItems;
    this.page = res.pagination.currentPage - 1;
    this.pageSize = res.pagination.perPage;
    this.isLoading = false;

    console.log('data source ', this.dataSource.data);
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
    this.studentService.deletestudent(value).subscribe((res) => {
      if (res.status) {
        this.toastservice.success('Student deleted successfully');

        // Filter out the deleted Student from the list
        this.dataSource.data = this.dataSource.data.filter(student => student.studentId !== value.studentId);

      } else {
        this.toastservice.error('Failed to delete Student');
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

}
