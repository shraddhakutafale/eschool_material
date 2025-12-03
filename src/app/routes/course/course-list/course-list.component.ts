import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { PageHeaderComponent } from '@shared';
import { CourseService } from '../course.service';
import { MatIconModule } from '@angular/material/icon';
import { ToastrService } from 'ngx-toastr';
import { ViewCourseComponent } from '../view-course/view-course.component';
import { Router } from '@angular/router';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { CommonModule } from '@angular/common';
import { MatCardContent, MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSortModule } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { SelectionModel } from '@angular/cdk/collections';
import { AssignFeeComponent } from '../assign-fee/assign-fee.component';
import { AssignSubjectComponent } from '../assign-subject/assign-subject.component';
import { AssignShiftComponent } from '../assign-shift/assign-shift.component';
import { SumAmountPipe } from '@shared/pipes/sum-amount.pipe';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';

@Component({
  selector: 'app-course-list',
  templateUrl: './course-list.component.html',
  styleUrl: './course-list.component.scss',
  providers: [],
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
    SumAmountPipe
  ],
})
export class CourseListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly toastService = inject(ToastrService);
  private readonly dialog = inject(MtxDialog);
  private readonly router = inject(Router);
  private readonly courseService = inject(CourseService);
  private readonly businessContext = inject(BusinessContextService);
  private readonly authService = inject(AuthService);



  displayedColumns: string[] = [
    'select',
    'itemName',
    'itemCode',
    'fees',
    'shift',
    'subject',
    'action'
  ];
  dataSource = new MatTableDataSource<any>([]);
  selection = new SelectionModel<any>(true, []); // Multi-selection model
  businessId: number = 0;
  businessSub!: Subscription;
  isLoading = true;
  totalRecords = 0;
  pageSize = 10;
  page = 0;
  sortField = 'itemTypeId';
  sortOrder = 'desc';
  searchTerm = '';
  filter: any = {};
  showFields = false;


  ngOnInit() {
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
      this.loadCourseList();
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

  loadCourseList() {
    this.isLoading = true;
    const params = {
      page: this.page + 1, // API expects 1-based index
      perPage: this.pageSize,
      sortField: this.sortField,
      sortOrder: this.sortOrder,
      search: this.searchTerm,
      filter: this.filter,
      itemTypeId: 1, // Filter by itemTypeId = 1 (Course)
      businessId: parseInt(this.businessId as any, 10) || 0

    };
    this.courseService.getAllPaging(params).subscribe(
      (res: any) => {
        console.log('API Response:', res); // Log the entire API response

        if (res && res.data) {
          // Apply the filtering logic here (example: filter based on itemTypeId)
          this.dataSource.data = res.data.filter(
            (product: { itemTypeId: any }) => Number(product.itemTypeId) === 1
          );

          console.log('Filtered Products (itemTypeId = 1):', this.dataSource); // Log the filtered products
        } else {
          console.log('No products found or empty data.');
        }

        // Handle pagination info
        this.totalRecords = res.pagination.totalItems;
        this.page = res.pagination.currentPage - 1;
        this.pageSize = res.pagination.perPage;

        this.isLoading = false;
      },
      (error: any) => {
        console.error('Error fetching products:', error);
        this.isLoading = false; // Stop loading on error
      }
    );
  }

  add() {
    this.router.navigate(['course/add-course']); // Change '/add-product' to the correct route
  }

  edit(record: any) {
    console.log(record);
    this.router.navigate(['/course/add-course', record.itemId], {
      state: { course: record },
    });
  }


  

  view(value: any) {
    const dialogRef = this.dialog.originalOpen(ViewCourseComponent, {
      width: '600px',
      data: value, // Pass student details to the View component
    });

    dialogRef.afterClosed().subscribe(() => {
      console.log('View dialog closed');
    });
  }

  delete(value: any) {
    this.courseService.delete(value).subscribe(res => {
      if (res.status) {
        this.toastService.success('Course deleted successfully');
        this.loadCourseList();
      }
    });
  }

  filters() {
    this.showFields = !this.showFields; // Toggle the visibility of fields when the button is clicked
  }

  filterSearch() {
    this.loadCourseList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadCourseList();
  }


  changeSort(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadCourseList();
  }


  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadCourseList();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadCourseList();
  }

  assignFee(value: any) {
    const dialogRef = this.dialog.originalOpen(AssignFeeComponent, {
      width: '600px',
      data: value, // Pass student details to the View component
    });

    dialogRef.afterClosed().subscribe(() => {
      console.log('Assign Fee dialog closed');
      this.loadCourseList();
    });
  }

  assignShift(value: any) {
    const dialogRef = this.dialog.originalOpen(AssignShiftComponent, {
      width: '600px',
      data: value, // Pass student details to the View component
    });

    dialogRef.afterClosed().subscribe(() => {
      console.log('Assign Shift dialog closed');
      this.loadCourseList();
    });
  }

  assignSubject(value: any) {
    const dialogRef = this.dialog.originalOpen(AssignSubjectComponent, {
      width: '600px',
      data: value, // Pass student details to the View component
    });

    dialogRef.afterClosed().subscribe(() => {
      console.log('Assign Subject dialog closed');
      this.loadCourseList();
    });
  }
}
