import { Component, OnInit, inject } from '@angular/core';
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
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { AuthService } from '@core';
import { Subscription } from 'rxjs';
import { BusinessContextService } from 'app/routes/business-context.service';
import { MatRadioModule } from '@angular/material/radio';
import { StaffService } from 'app/routes/staff/staff.service';
import { ViewStaffComponent } from 'app/routes/staff/view-staff/view-staff.component';
import { AddContactComponent } from './add-contact/add-contact.component';
import { ContactService } from '../contact.service';
import { ViewContactDetailsComponent } from '../view-contact-details/view-contact-details.component';

@Component({
  selector: 'app-contact-details',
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
    MatDialogModule,
  ],
  templateUrl: './contact-details.component.html',
  styleUrl: './contact-details.component.scss',
})
export class ContactDetailsComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastservice = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly contactService = inject(ContactService);
  private readonly businessContext = inject(BusinessContextService);
  private readonly authService = inject(AuthService);

  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('title'),
      field: 'title',
      sortable: true,
      minWidth: 150,
      width: '150px',
    },
    {
      header: this.translate.stream('Created Date'),
      field: 'createdDate',
      minWidth: 150,
      width: '150px',
    },
    {
      header: this.translate.stream('operation'),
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

  list: any[] = [];
  isLoading = true;
  businessId: number = 0;
  businessSub!: Subscription;
  totalRecords = 0;
  pageSize = 10;
  page = 0;
  sortField = 'contactId';
  sortOrder = 'desc';
  searchTerm = '';
  filter: any = {};
  showFields = false;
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

  ngOnInit() {
    this.authService.user().subscribe(user => {
      this.businessId = user?.businessId || 0;

      if (this.businessId) {
        this.loadContactList();
      } else {
        this.toastservice.error('Business ID not found for the current user');
      }
    });
  }

  loadContactList() {
    this.isLoading = true;

    const params = {
      page: this.page + 1, // API expects 1-based index
      perPage: this.pageSize,
      sortField: this.sortField,
      sortOrder: this.sortOrder,
      search: this.searchTerm,
      filter: this.filter,
      businessId: this.businessId, // ✅ ensure businessId always passed
    };

    this.contactService.getAllPaging(params).subscribe({
      next: res => {
        this.list = res.data;
        this.totalRecords = res.pagination.totalItems;
        this.page = res.pagination.currentPage - 1;
        this.pageSize = res.pagination.perPage;
        this.isLoading = false;
      },
      error: () => {
        this.toastservice.error('Failed to load contacts');
        this.isLoading = false;
      },
    });
  }

  onDateRangeChange() {
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];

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
    } else {
      this.filter.startDate = '';
      this.filter.endDate = '';
    }

    this.loadContactList();
  }

  filterSearch() {
    this.loadContactList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadContactList();
  }

  add(value: any = null) {
    const dialogRef = this.dialog.originalOpen(AddContactComponent, {
      width: '600px',
      data: value,
    });
    dialogRef.afterClosed().subscribe(() => {
      this.loadContactList();
    });
  }

  filters() {
    this.showFields = !this.showFields;
  }

 edit(record: any) {
  const ref = this.dialog.originalOpen(AddContactComponent, {
    width: '600px',
    data: { contact: record } // pass the contact record to edit
  });

  ref.afterClosed().subscribe(result => {
    if (result) {
      this.loadContactList(); // reload the contact list after save
    }
  });
}

  view(value: any) {
    const dialogRef = this.dialog.originalOpen(ViewContactDetailsComponent, {
      width: '600px',
      data: value,
    });

    dialogRef.afterClosed().subscribe(() => {
      console.log('View dialog closed');
    });
  }

  delete(value: any) {
    const payload = { contactId: value.contactId };
    this.contactService.deleteContact(payload).subscribe(res => {
      if (res.status) {
        this.toastservice.success('Contact deleted successfully');
        this.loadContactList();
      } else {
        this.toastservice.error('Failed to delete contact');
      }
    });
  }

  changeSelect(e: any) {
    console.log(e);
  }

  changeSort(e: any) {
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadContactList();
  }

  changePage(e: any) {
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadContactList();
  }

  changePageSize(e: any) {
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadContactList();
  }
}
