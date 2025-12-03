import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '@shared';
import { ToastrService } from 'ngx-toastr';
import { CourseService } from '../course.service';
import { AddSubjectComponent } from '../add-subject/add-subject.component';
import { sub } from 'date-fns';
import { ViewSubjectComponent } from '../view-subject/view-subject.component';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';

@Component({
  selector: 'app-subject-list',
  imports: [
   FormsModule,
     CommonModule,
     MatSelectModule,

     MatButtonModule,
     MatCheckboxModule,
     MatRadioModule,
     MatIconModule,
     MtxGridModule,
     PageHeaderComponent,
     MatPaginatorModule,
     MatCardModule,



  ],
  templateUrl: './subject-list.component.html',
  styleUrl: './subject-list.component.scss'
})
export class SubjectListComponent implements OnInit {
private readonly translate = inject(TranslateService);
    private readonly dialog = inject(MtxDialog);
    private readonly courseService = inject(CourseService);
    private readonly toastservices = inject(ToastrService);
    private readonly businessContext = inject(BusinessContextService);
      private readonly authService = inject(AuthService);
    


    columns: MtxGridColumn[] = [
      {
        header: this.translate.stream('Subject Name'),
        field: 'subjectName',
        sortable: true,
        minWidth: 100,
        width: '200px',
      },
      {
        header: this.translate.stream('Subject Description'),
        field: 'subjectDesc',
        sortable: true,
        disabled: true,
        minWidth: 200,
        width: '100px',
      },

      {
        header: this.translate.stream('course.operation'),
        field: 'operation',
        minWidth: 140,
        width: '140px',
        pinned: 'right',
        type: 'button',
        buttons: [
          {
            type: 'icon',
            icon: 'edit',
            tooltip: this.translate.stream('edit'),
            click: record => this.edit(record),
          },
          {
            type: 'icon',
            icon: 'visibility',
            tooltip: this.translate.stream('view'),
            click: record => this.view(record),
          },
          {
            type: 'icon',
            color: 'warn',
            icon: 'delete',
            tooltip: this.translate.stream('delete'),
            pop: {
              title: this.translate.stream('confirm_delete'),
              closeText: this.translate.stream('close'),
              okText: this.translate.stream('ok'),
            },
            click: record => this.delete(record),
          },
        ],
      },
    ];
    list: any[] = [];
  isLoading = true;
  businessId: number = 0;
  businessSub!: Subscription;
  totalRecords = 0;
  pageSize = 10;
  page = 0;
  sortField = 'subjectId';
  sortOrder = 'desc';
  searchTerm = '';
  filter: any = {};
  showFields=false;


  multiSelectable = true;
  rowSelectable = true;
  hideRowSelectionCheckbox = false;
  showToolbar = true;
  columnHideable = true;
  columnSortable = true;
  columnPinnable = true;
  rowHover = false;
  rowStriped = false;
  showPaginator = false;
  columnResizable = false;


    ngOnInit() {
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;

        this.loadSubjectList();      
    });
  }

    loadSubjectList() {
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
      this.courseService.getAllSubjectPaging(params).subscribe((res) => {
        this.list = res.data;
        this.totalRecords = res.pagination.totalItems;
        this.page = res.pagination.currentPage - 1;
        this.pageSize = res.pagination.perPage;
        this.isLoading = false;
      });
    }



    filterSearch() {

      this.loadSubjectList();
    }

    clearFilter() {
      this.searchTerm = '';
      this.filter = {};
      this.loadSubjectList();
    }



  filters() {
    this.showFields = !this.showFields;  // Toggle the visibility of fields when the button is clicked
  }


    add() {
      const dialogRef = this.dialog.originalOpen(AddSubjectComponent, {
        width: '800px',
        data: {},
      });

      dialogRef.afterClosed().subscribe((updatedSubject) => {
        this.loadSubjectList();
      });
    }



      edit(value: any) {
        const dialogRef = this.dialog.originalOpen(AddSubjectComponent, {
          width: '800px',
          data: value,
        });
    
        dialogRef.afterClosed().subscribe(() => {
        this.loadSubjectList();
        });
      }
    
     view(value: any) {
              const dialogRef = this.dialog.originalOpen(ViewSubjectComponent, {
                width: '600px',
                data: value,  // Pass student details to the View component
              });

              dialogRef.afterClosed().subscribe(() => {
                console.log('View dialog closed');
              });
            }

    delete(value: any) {
      this.courseService.deletesubject(value).subscribe((res) => {
        if (res.status) {
          this.toastservices.success('Subject deleted successfully');
          this.loadSubjectList();
          // Filter out the deleted Subject from the list
          this.list = this.list.filter(subject => subject.subjectId !== value.subjectId);


        } else {
          this.toastservices.error('Failed to delete Subject');
        }
      });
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
    this.loadSubjectList();
  }



    changeSelect(e: any) {
      console.log(e);
    }

    changeSort(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadSubjectList();
    }




    changePage(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadSubjectList();
    }

    changePageSize(e: any) {
      console.log(e);
      this.pageSize = e.pageSize;
      this.page = e.pageIndex;
      this.loadSubjectList();
    }




}
