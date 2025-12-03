import { Component, OnInit, TemplateRef, ViewChild, inject } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { SelectionModel } from '@angular/cdk/collections';
import { FormsModule } from '@angular/forms';
import { PageHeaderComponent } from '@shared';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatPaginatorModule } from '@angular/material/paginator';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { AuthService } from '@core';
import { SurveyService } from '../survey.service';
import { Subscription } from 'rxjs';
import { AssignSurveyUserComponent } from '../assign-survey-user/assign-survey-user.component';

@Component({
  selector: 'app-survey-list',
  standalone: true,
  templateUrl: './survey-list.component.html',
  styleUrls: ['./survey-list.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    CommonModule,
    MatDialogModule,
    PageHeaderComponent,
    FormsModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatOptionModule,
    MtxGridModule,
    MatPaginatorModule,
    MatCardModule,
  ],
})
export class SurveyListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly surveyService = inject(SurveyService);
  private readonly toastservice = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  displayedColumns: string[] = ['select', 'formHeader', 'formDescripton', 'createdDate', 'action'];
@ViewChild('assignedTpl', { static: true }) assignedTpl!: TemplateRef<any>;


  dataSource = new MatTableDataSource<any>();
  selection = new SelectionModel<any>(true, []);
  isLoading = false;
  page = 0;
  pageSize = 10;
  totalRecords = 0;
  showFields = false;
  businessId: number = 0;
  businessSub!: Subscription;

  list: any[] = [];
  sortField = 'formId'; // Adjust to actual field used for sorting
  sortOrder = 'asc';
  searchTerm = '';

  // Table/Display options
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
  expandable = false;
  columnResizable = false;
  filter: any = {
    formHeader: '',
    formDescripton: '',
    startDate: '',
    endDate: '',
    dateRange: '',
    footerMessage: '',
  };

  selectedRows: any[] = [];
  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('Title'),
      field: 'formHeader',
      sortable: true,
      minWidth: 150,
    },
    {
      header: this.translate.stream('Description'),
      field: 'formDescripton',
      minWidth: 200,
    },
    {
  header: this.translate.stream('Assigned To'),
  field: 'assignedUserCount',
  formatter: (row: any) =>
    `<a href="javascript:void(0)" style="color: #007bff; text-decoration: underline;">${row.assignedUserCount || 0} User</a>`,
  minWidth: 100,
}

,

    {
      header: this.translate.stream('Created Date'),
      field: 'createdDate',
      minWidth: 150,
      width: '150px',
    },
    {
      header: this.translate.stream('Operation'),
      field: 'operation',
      minWidth: 200,
      width: '200px',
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
  // constructor(private surveyService: SurveyService, ) {}
  ngOnInit(): void {
    this.authService.user().subscribe(user => {
      this.businessId = user?.businessId || 0;
      this.loadFormList();
      this.isLoading = false;
    });
  }
  add() {
    this.router.navigate(['survey/add-survey']); // Change '/add-product' to the correct route
  }
  loadFormList() {
  this.isLoading = true;
  const params = {
    page: this.page + 1,
    perPage: this.pageSize,
    sortField: this.sortField,
    sortOrder: this.sortOrder,
    search: this.searchTerm,
    filter: this.filter,
    businessId: parseInt(this.businessId as any, 10) || 0,
  };

  this.surveyService.getAllFormPaging(params).subscribe(res => {
   this.list = res.data.map((form: any) => ({
  ...form,
  assignedUserCount: form.assignedUserCount || 0
}));

    this.totalRecords = res.pagination.totalItems;
    this.page = res.pagination.currentPage - 1;
    this.pageSize = res.pagination.perPage;
    this.isLoading = false;
  });
}

onRowClick(event: any): void {
  const row = event?.rowData;

  if (!row?.formId) {
    console.warn('formId is missing from the row:', row);
    return;
  }

  const dialogRef = this.dialog.originalOpen(AssignSurveyUserComponent, {
    width: '500px',
    data: {
      formId: row.formId,
      formHeader: row.formHeader,
      formDescripton: row.formDescripton,
      businessId: row.businessId,
      createdDate: row.createdDate,
      assign: row.assignedTo || 'Not Assigned',
      message: row.message || ''
    }
  });

  dialogRef.afterClosed().subscribe(result => {
    if (result) {
      this.loadFormList(); 
    }
  });
}



  filterSearch() {
    this.loadFormList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {
      formHeader: '',
      formDescripton: '',
      startDate: '',
      endDate: '',
      dateRange: '',
    };
    this.loadFormList();
  }
  openAssignUser(row: any): void {
  const dialogRef = this.dialog.originalOpen(AssignSurveyUserComponent, {
    width: '700px',
    data: {
      formId: row.formId
    }
  });

  dialogRef.afterClosed().subscribe(result => {
    if (result) {
      this.loadFormList(); // Reload to update assignment
    }
  });
}


  toggleFilters() {
    this.showFields = !this.showFields;
  }
  onDateRangeChange() {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    if (this.filter.dateRange === 'last7days') {
      const d = new Date();
      d.setDate(today.getDate() - 7);
      this.filter.startDate = d.toISOString().split('T')[0];
      this.filter.endDate = todayStr;
    } else if (this.filter.dateRange === 'last30days') {
      const d = new Date();
      d.setDate(today.getDate() - 30);
      this.filter.startDate = d.toISOString().split('T')[0];
      this.filter.endDate = todayStr;
    } else {
      this.filter.startDate = '';
      this.filter.endDate = '';
    }

    this.filterSearch();
  }
  changeSort(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadFormList();
  }

edit(row: any) {
  console.log('Editing formId:', row.formId);
  this.router.navigate(['/survey/edit-survey-form', row.formId]);


}



  view(row: any) {
    console.log('View', row);
  }

  filters() {
    this.showFields = !this.showFields;
  }
  changePage(event: any) {
    this.page = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadFormList(); // Or use your backend API if available
  }
  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadFormList();
  }
  changeSelect(e: any) {
    console.log(e);
  }

  // delete(value: any) {
  //   this.surveyService.deleteForm(value).subscribe(res => {
  //     if (res.status) {
  //       this.toastservice.success('form deleted successfully');
  //       this.loadFormList();
  //       // Filter out the deleted lead from the list
  //       this.list = this.list.filter(form => form.formId !== value.formId);
  //     } else {
  //       this.toastservice.error('Failed to delete gallery');
  //     }
  //   });
  // }

delete(value: any) {
  // Check if there are assigned users
  if (value.assignedUserCount && value.assignedUserCount > 0) {
    this.toastservice.warning(
      'Please remove assigned users before deleting this form'
    );
    return; // Stop deletion
  }

  // Proceed with deletion if no assigned users
  this.surveyService.deleteForm(value).subscribe(res => {
    if (res.status) {
      this.toastservice.success('Form deleted successfully');
      this.loadFormList();
      // Remove from local list as well
      this.list = this.list.filter(form => form.formId !== value.formId);
    } else {
      this.toastservice.error('Failed to delete form');
    }
  });
}


}
