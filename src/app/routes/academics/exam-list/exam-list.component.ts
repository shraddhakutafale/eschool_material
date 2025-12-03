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
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { CommonModule } from '@angular/common';
import { MatCardContent, MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSortModule } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { SelectionModel } from '@angular/cdk/collections';
import { AcademicsService } from '../academics.service';
import { AddExamComponent } from '../add-exam/add-exam.component';
import { MatSelectModule } from '@angular/material/select';
import { AssignCourseExamComponent } from '../assign-course-exam/assign-course-exam.component';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';


@Component({
  selector: 'app-exam-list',
  imports: [
     CommonModule,
        FormsModule,
        MatButtonModule,
        MatCheckboxModule,
        MatRadioModule,
        MatIconModule,
        MtxGridModule,
        PageHeaderComponent,
        MatPaginator,
        MatCardModule,
        MatCardContent,
        MatTableModule,
        MatPaginatorModule,
        MatProgressBar,
        MatSortModule,
        MatSelectModule,


  ],

  templateUrl: './exam-list.component.html',
  styleUrl: './exam-list.component.scss'
})
export class ExamListComponent implements OnInit{
  private readonly translate = inject(TranslateService);
   private readonly dialog = inject(MtxDialog);
   private readonly toastservice = inject(ToastrService);
   private readonly router = inject(Router);
   private readonly academicsService = inject(AcademicsService);
  private readonly businessContext = inject(BusinessContextService);
  private readonly authService = inject(AuthService);
  


   displayedColumns: string[] = [
     'select',
     'examName',
     'examCode',
     'course',
     'action',
   ];
   academicYears: string[] = [];
   businessId: number = 0;
   businessSub!: Subscription;
   selectedAcademicYear: string = '';
   dataSource = new MatTableDataSource<any>([]);
   selection = new SelectionModel<any>(true, []);
   isLoading = true;
   totalRecords = 0;
   pageSize = 10;
   page = 0;
   sortField = 'examId';
   sortOrder = 'desc';
   searchTerm = '';
   filter: any = {};
   showFields = false;

    ngOnInit() {
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;

        this.generateAcademicYears(2000);
        this.setSelectedAcademicYear();
        this.loadExamList();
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

  loadExamList() {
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

  this.academicsService.getAllPaging(params).subscribe(res => {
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
     this.loadExamList();
   }

   clearFilter() {
     this.searchTerm = '';
     this.filter = {};
     this.loadExamList();
   }

   filters() {
     this.showFields = !this.showFields; // Toggle the visibility of fields when the button is clicked
   }

   add() {
      const dialogRef = this.dialog.originalOpen(AddExamComponent, {
        width: '800px',
        data: {},
      });

      dialogRef.afterClosed().subscribe(() => {
        this.loadExamList();
      });
    }

  edit(value: any) {
    const dialogRef = this.dialog.originalOpen(AddExamComponent, {
      width: '800px',
      data: value,
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadExamList();
    });
  }

  delete(value: any) {
    this.academicsService.deleteExam(value).subscribe((res) => {
      if (res.status) {
        this.toastservice.success('Exam deleted successfully');

        // Filter out the deleted Student from the list
        this.dataSource.data = this.dataSource.data.filter(exam => exam.examId !== value.examId);

      } else {
        this.toastservice.error('Failed to delete Student');
      }
    });
  }

   changeSort(e: any) {
     console.log(e);
     this.pageSize = e.pageSize;
     this.page = e.pageIndex;
     this.loadExamList();
   }

   changePage(e: any) {
     console.log(e);
     this.pageSize = e.pageSize;
     this.page = e.pageIndex;
     this.loadExamList();
   }

   changePageSize(e: any) {
     console.log(e);
     this.pageSize = e.pageSize;
     this.page = e.pageIndex;
     this.loadExamList();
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
     this.loadExamList();
   }


     assignCourse(value: any) {
       const dialogRef = this.dialog.originalOpen(AssignCourseExamComponent, {
         width: '1200px',
         data: value, // Pass student details to the View component
       });

       dialogRef.afterClosed().subscribe(() => {
         console.log('Assign Subject dialog closed');
         this.loadExamList();
       });
     }
 }
