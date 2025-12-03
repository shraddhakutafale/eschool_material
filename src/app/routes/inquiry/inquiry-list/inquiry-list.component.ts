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
import { AuthService } from '@core';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { PageHeaderComponent } from '@shared';
import { BusinessContextService } from 'app/routes/business-context.service';
import { EventService } from 'app/routes/event/event.service';
import { ViewEventComponent } from 'app/routes/event/view-event/view-event.component';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { InquiryService } from '../inquiry.service';

@Component({
  selector: 'app-inquiry-list',
  imports: [ CommonModule,
      FormsModule,
      MatButtonModule,
      MatCheckboxModule,
      MatRadioModule,
      MatIconModule,
      MtxGridModule,
      PageHeaderComponent,
      MatPaginatorModule,
      MatCardModule,
      MatSelectModule],
  templateUrl: './inquiry-list.component.html',
  styleUrl: './inquiry-list.component.scss'
})
export class InquiryListComponent implements OnInit {
 private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly toastservice = inject(ToastrService);
  private readonly router = inject(Router);

  private readonly eventService = inject(EventService);
    private readonly inquiryService = inject(InquiryService);

  private readonly businessContext = inject(BusinessContextService);
    private readonly authService = inject(AuthService);
  


  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('Inquiry No'),
      field: 'inquiryNo',
      sortable: true,
      minWidth: 100,
      width: '200px',
    },
 {
      header: this.translate.stream('Name'),
      field: 'name',
      sortable: true,
      minWidth: 100,
      width: '200px',
    },

    {
      header: this.translate.stream('Email'),
      field: 'email',
      sortable: true,
      minWidth: 100,
      width: '200px',
    },

     {
      header: this.translate.stream('Phone'),
      field: 'phone',
      sortable: true,
      minWidth: 100,
      width: '200px',
    },


    {
      header: this.translate.stream('Subject'),
      field: 'subject',
      sortable: true,
      minWidth: 150,
      width: '150px',
    },
    {
      header: this.translate.stream('Assigned To'),
      field: 'assignedTo',
      sortable: true,
      minWidth: 150,
      width: '150px',
    },

     {
      header: this.translate.stream('Remark'),
      field: 'remarks',
      sortable: true,
      minWidth: 100,
      width: '200px',
    },

      {
      header: this.translate.stream('Message'),
      field: 'message',
      sortable: true,
      minWidth: 100,
      width: '200px',
    },
 {
      header: this.translate.stream('Status'),
      field: 'status',
      sortable: true,
      minWidth: 100,
      width: '200px',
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
  sortField = 'inquiryId';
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
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
      this.loadInquiryList();
    });
  }

  
 loadInquiryList() {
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
    this.inquiryService.getAllInquiryPaging(params).subscribe((res) => {
      this.list = res.data;
      this.totalRecords = res.pagination.totalItems;
      this.page = res.pagination.currentPage - 1;
      this.pageSize = res.pagination.perPage;
      this.isLoading = false;
    });
  }

  filterSearch() {
    this.loadInquiryList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadInquiryList();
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
    this.loadInquiryList();
  }

  add() {
    this.router.navigate(['inquiry/add-inquiry']); // Change '/add-product' to the correct route
  }

  filters() {
    this.showFields = !this.showFields;  // Toggle the visibility of fields when the button is clicked
  }


  edit(record: any) {
    console.log(record);
    this.router.navigate(['/inquiry/add-inquiry', record.inquiryId], {
      state: { inquiry: record },
    });
  }




  delete(value: any) {
    this.inquiryService.deleteInquiry(value).subscribe((res) => {
      if (res.status) {
        this.toastservice.success('Inquiry deleted successfully');
       this.loadInquiryList();
        this.list = this.list.filter(inquiry => inquiry.inquiryId !== value.inquiryId);
      } else {
        this.toastservice.error('Failed to delete Inquiry');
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
    this.loadInquiryList();
  }

  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadInquiryList();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadInquiryList();
  }

}
