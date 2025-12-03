import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { MatColumnDef, MatTableDataSource, MatTableModule } from '@angular/material/table';
import { SelectionModel } from '@angular/cdk/collections';
import { PageHeaderComponent } from '@shared';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule, MatCheckbox } from '@angular/material/checkbox';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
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
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-survey-data',
  imports: [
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
    MatTableModule,
    MatColumnDef,
    MtxGridModule,
    MatPaginatorModule,
    MatCardModule,
    MatCheckbox
],
  templateUrl: './survey-data.component.html',
  styleUrl: './survey-data.component.scss',
})
export class SurveyDataComponent implements OnInit {
  private readonly surveyService = inject(SurveyService);
  private readonly toastservice = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  surveyList: any[] = [];
  dataSource = new MatTableDataSource<any>([]);
  selection = new SelectionModel<any>(true, []);
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  isLoading = false;
  page = 0;
  pageSize = 10;
  totalRecords = 0;
  showFields = false;
  businessId: number = 0;
  businessSub!: Subscription;
displayedColumnsWithoutSelect: string[] = [];
  list: any[] = [];
  sortField = 'formId'; // Adjust to actual field used for sorting
  sortOrder = 'asc';
  searchTerm = '';
popoverRow: any = null;
selectedFormId: number | null = null;
selectedUserId: number | null = null;
assignedUsers: any[] = [];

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
  displayedColumns: string[] = ['select'];
  dynamicColumns: string[] = [];
  columnResizable = false;
  filter: any = {
    formHeader: '',
    formDescripton: '',
    startDate: '',
    endDate: '',
    dateRange: '',
    footerMessage: '',
  };
selectedStatus: string = 'All'; 
  selectedRows: any[] = [];

  ngOnInit(): void {
    this.authService.user().subscribe(user => {
      this.businessId = user?.businessId || 0;
      this.isLoading = false;
      this.getAllSurvey();
      
    });
  }

openStatusPopover(row: any): void {
  this.popoverRow = this.popoverRow === row ? null : row;
}


closePopover(): void {
  this.popoverRow = null;
}

changeStatus(row: any, newStatus: string): void {
  const payload = {
    formDataId: row.formDataId,
    status: newStatus
  };

  console.log('Sending payload:', payload);

  this.surveyService.updateFormStatus(payload).subscribe({
    next: (response) => {
      row.status = newStatus;
      this.closePopover();
    },
    error: (err) => {
      console.error('Failed to update status', err);
      alert('Failed to update status');
    }
  });
}

getStatusClass(status: string): string {
  switch (status) {
    case 'Red':
      return 'btn-outline-danger';
    case 'Yellow':
      return 'btn-outline-warning';
    case 'Green':
      return 'btn-outline-success';
    case 'New':
      return 'btn-outline-primary';
    case 'All':
      return 'btn-outline-secondary';
    default:
      return 'btn-outline-secondary';
  }
}


statusOptions = [
  { label: 'All', value: 'All' },
  { label: 'New', value: 'New' },
  { label: 'Red', value: 'Red' },
  { label: 'Yellow', value: 'Yellow' },
  { label: 'Green', value: 'Green' },
];
filterByStatus(status: string): void {
  this.selectedStatus = status;

  if (status === 'All') {
    this.dataSource.filter = ''; // reset filter
  } else {
    this.dataSource.filter = status.trim().toLowerCase(); // apply filter
  }
}
ngAfterViewInit() {
  this.dataSource.filterPredicate = (data: any, filter: string): boolean => {
    return data.status?.toLowerCase() === filter;
  };
}



  // selectForm(event: any) {
  //   console.log('Selected Form:', event);
  // }
selectForm(formId: number) {
  this.selectedFormId = formId;
  this.selectedUserId = null;
  this.dataSource.data = [];
  this.displayedColumns = ['select', 'status'];

  const body = {
    formId,
    businessId: this.businessId
  };

  this.surveyService.getAssignedBusinessUsers(body).subscribe(
    res => {
      this.assignedUsers = res.data || [];

      if (this.assignedUsers.length === 0) {
        // 🔥 No assigned users, so directly load data for the form only
        this.loadFormData(formId, null);
      }
    },
    err => {
      console.error('Failed to load assigned users.', err);
      this.assignedUsers = [];
    }
  );
}




onFormSelect(formId: number) {
  this.selectedFormId = formId;
  this.selectedUserId = null;
  this.dataSource.data = []; // clear table

  const body = {
    formId,
    businessId: this.businessId
  };

 this.surveyService.getAssignedBusinessUsers(body).subscribe(
  res => {
    if (res.data.length === 0) {
      this.toastservice.warning('No users assigned to this form.');
    }
    this.assignedUsers = res.data;
  },
  err => {
    this.toastservice.error('Failed to load assigned users.');
    this.assignedUsers = [];
  }
);
}
onUserSelect(userId: number) {
  this.selectedUserId = userId;
  if (this.selectedFormId && this.selectedUserId) {
    this.loadFormData(this.selectedFormId, this.selectedUserId);
  }
}
loadFormData(formId: number, userId: number | null) {
  this.isLoading = true;

  const body = {
    formId,
    businessId: this.businessId,
    userId, // could be null
    page: this.page + 1,
    pageSize: this.pageSize,
    sortField: this.sortField,
    sortOrder: this.sortOrder,
    search: this.searchTerm,
    filter: this.filter,
  };

  this.surveyService.getAllFormData(body).subscribe(
    response => {
    const parsedRows = response.data.map((item: any) => {
  const parsed = JSON.parse(item.formDataJson);
  return {
    ...parsed,
    formDataId: item.formDataId,  // ✅ Preserve this!
    status: item.status || 'New'
  };
});


      this.dynamicColumns = parsedRows.length ? Object.keys(parsedRows[0]).filter(k => k !== 'status') : [];
      this.displayedColumns = ['select', ...this.dynamicColumns, 'status'];
      this.dataSource = new MatTableDataSource(parsedRows);
      this.totalRecords = response.pagination?.totalItems || 0;
      this.isLoading = false;
    },
    error => {
      console.error('Failed to load survey data', error);
      this.isLoading = false;
    }
  );
}


getAssignedUsers(formId: number) {
  const body = {
    formId,
    businessId: this.businessId
  };

  this.surveyService.getAssignedBusinessUsers(body).subscribe(
    (res: any) => {
      console.log('Assigned users:', res.data);
      this.assignedUsers = res.data || [];
      console.log('Assigned Users:', this.assignedUsers);
    },
    error => {
      console.error('Failed to load users', error);
      this.assignedUsers = [];
    }
  );
}

selectUser(userId: number) {
  if (this.selectedFormId && userId) {
    this.getAllSurveyData(this.selectedFormId, userId);
  }
}


  getAllSurvey() {
    this.isLoading = true;
    const body = { businessId: this.businessId };
    this.surveyService.getAllForm(body).subscribe(
      response => {
        console.log('All Survey:', response);

        // Case: API returns { status: true, data: [...] }
        this.surveyList = response.data || []; // extract array correctly

        this.isLoading = false;
      },
      error => {
        console.error('Survey load failed', error);
        this.isLoading = false;
      }
    );
  }

getAllSurveyData(formId: number, userId: number) {
  this.isLoading = true;

  const body = {
    formId,
    userId, // ✅ Pass selected user
    page: this.page + 1,
    pageSize: this.pageSize,
    sortField: this.sortField,
    sortOrder: this.sortOrder,
    search: this.searchTerm,
    businessId: this.businessId,
    filter: this.filter,
  };

  this.surveyService.getAllFormData(body).subscribe(
    response => {
    const parsedRows = response.data.map((item: any) => {
  const parsed = JSON.parse(item.formDataJson);
  return {
    ...parsed,
    formDataId: item.formDataId,
    status: item.status || 'New'
  };
});



      if (parsedRows.length > 0) {
        this.dynamicColumns = Object.keys(parsedRows[0]).filter(k => k !== 'status');
        this.displayedColumns = ['select', ...this.dynamicColumns, 'status'];
      } else {
        this.dynamicColumns = [];
        this.displayedColumns = ['select', 'status'];
      }

      this.dataSource = new MatTableDataSource(parsedRows);
      this.totalRecords = response.pagination?.totalItems || 0;
      this.page = response.pagination?.currentPage - 1 || 0;
      this.pageSize = response.pagination?.perPage || 10;
      this.isLoading = false;
    },
    error => {
      console.error('Survey data load failed', error);
      this.isLoading = false;
    }
  );
}







  add() {
    this.router.navigate(['survey/add-survey']); // Change '/add-product' to the correct route
  }
  isAllSelected() {
  const numSelected = this.selection.selected.length;
  const numRows = this.dataSource.data.length;
  return numSelected === numRows;
}

toggleAllRows() {
  if (this.isAllSelected()) {
    this.selection.clear();
  } else {
    this.dataSource.data.forEach(row => this.selection.select(row));
  }
}

toggleRow(row: any) {
  this.selection.toggle(row);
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
  }
  changeSort(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
  }

  edit(row: any) {
    console.log('Edit', row);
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
  }
  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
  }
  changeSelect(e: any) {
    console.log(e);
  }

  delete(value: any) {
    this.surveyService.deleteForm(value).subscribe(res => {
      if (res.status) {
        this.toastservice.success('form deleted successfully');
        // Filter out the deleted lead from the list
        this.list = this.list.filter(form => form.formId !== value.formId);
      } else {
        this.toastservice.error('Failed to delete gallery');
      }
    });
  }
}
