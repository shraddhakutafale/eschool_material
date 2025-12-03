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
import { AddDonationComponent } from '../add-donation/add-donation.component';
import { DonationService } from '../donation.service';
import { ViewDonationComponent } from '../view-donation/view-donation.component';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import * as XLSX from 'xlsx';
import { DonationReceiptComponent } from '../donation-receipt/donation-receipt.component';
import { Subscription } from 'rxjs';
import { BusinessContextService } from 'app/routes/business-context.service';
import { AuthService } from '@core';


@Component({
  selector: 'app-donation-list',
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
        MtxGridModule,
        MatPaginatorModule,
        MatCardModule,
  ],
  templateUrl: './donation-list.component.html',
  styleUrl: './donation-list.component.scss'
})
export class DonationListComponent implements OnInit {
private readonly translate = inject(TranslateService);
    private readonly dialog = inject(MtxDialog);
    private readonly DonationService = inject(DonationService);
    private readonly toastservice = inject(ToastrService);
    private readonly router = inject(Router);
    private readonly authService = inject(AuthService);


    columns: MtxGridColumn[] = [

      {
        header: this.translate.stream('Full Name'),
        field: 'name',
        sortable: true,
        disabled: true,
        minWidth: 200,
        width: '200px',
      },
      {
        header: this.translate.stream('Mobile No'),
        field: 'mobileNo',
        minWidth: 100,
      },
      {
        header: this.translate.stream('Pan No'),
        field: 'panNo',
        minWidth: 100,
      },

      {
        header: this.translate.stream('Email'),
        field: 'email',
        minWidth: 100,
      },
      {
        header: this.translate.stream('Financial Year'),
        field: 'financialYear',
        minWidth: 100,
      },

      {
        header: this.translate.stream('Amount'),
        field: 'amount',
        minWidth: 120,
        width: '120px',
      },
      {
        header: this.translate.stream('Status'),
        field: 'status',
        minWidth: 120,
        width: '120px',
      },
      {
        header: this.translate.stream('Created Date'),
        field: 'transactionDate',
        minWidth: 120,
        width: '120px',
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

          {
            type: 'icon',
            icon: 'receipt',  // You can use 'receipt' or 'description' as the document icon
            tooltip: this.translate.stream('view receipt'),  // Change tooltip to "View Receipt"
            click: (record) => this.viewReceipt(record),  // Call the function to view the receipt
          }


        ],
      },
    ];



  list: any[] = [];
  isLoading = true;
  businessId: number = 0;
  businessSub!: Subscription;  totalRecords = 0;
  pageSize = 10;
  page = 0;
  sortField = 'donationId';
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
  selectedRows = []; // Store the selected rows



  ngOnInit() {
    this.authService.user().subscribe((user) => {
      if (user) {
        this.businessId = user.businessId || 0; // Set businessId from user data
        this.loadDonationList();
      }
    });
  }



  filterSearch() {
    this.loadDonationList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadDonationList();
  }


    loadDonationList() {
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
    this.DonationService.getAllDonationPaging(params).subscribe((res) => {
      this.list = res.data;
      this.totalRecords = res.pagination.totalItems;
      this.page = res.pagination.currentPage - 1;
      this.pageSize = res.pagination.perPage;
      this.isLoading = false;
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
      this.loadDonationList();
    }


  // Export to Excel logic for selected rows or all rows
exportToExcel(exportType: string = 'all') {
  const excelHeader = ['Sr No', 'Name', 'Mobile No','Pan No', 'Amount', 'Status', 'Date'];

  // Export either selected rows or the entire list
  const dataToExport = exportType === 'selected' && this.selectedRows?.length > 0
    ? this.selectedRows
    : this.list;

  // Prepare the data in a format suitable for Excel
  const excelData = dataToExport.map((item, index) => ({
    'Sr No': index + 1,
    'Name': item.name,
    'Mobile No': item.mobileNo,
    'Pan No': item.panNo,
    'Amount': item.amount,
    'Status': item.status,
    'Date': item.transactionDate
  }));

  // Create a new workbook and append the data
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);
  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Donations');

  // Export the workbook to Excel
  XLSX.writeFile(wb, 'donations_list.xlsx');
}

    add() {
      this.router.navigate(['donation/add-donation']); // Change '/add-product' to the correct route
    }

    filters() {
      this.showFields = !this.showFields;  // Toggle the visibility of fields when the button is clicked
    }


    edit(record: any) {
      console.log(record);
      this.router.navigate(['/donation/add-donation', record.donationId], {
        state: { donation: record },
      });
    }

      view(value: any) {
              const dialogRef = this.dialog.originalOpen(ViewDonationComponent, {
                width: '600px',
                data: value,  // Pass student details to the View component
              });

              dialogRef.afterClosed().subscribe(() => {
                console.log('View dialog closed');
              });
      }

      delete(value: any) {
        this.DonationService.deletedonation(value).subscribe((res) => {
          if (res.status) {
            this.toastservice.success('Donation deleted successfully');

            this.list = this.list.filter(donation => donation.donationId !== value.donationId);

          } else {
            this.toastservice.error('Failed to delete Donation');
          }
        });
      }

      viewReceipt(value: any) {
        const dialogRef = this.dialog.originalOpen(DonationReceiptComponent, {
          width: '800px',
          data: value,  // Pass student details to the View component
        });

        dialogRef.afterClosed().subscribe(() => {
          console.log('View dialog closed');
        });
}




      changeSelect(e: any) {
        console.log(e);
      }

      changeSort(e: any) {
        console.log(e);
        this.pageSize = e.pageSize;
        this.page = e.pageIndex;
        this.loadDonationList();
      }

      changePage(e: any) {
        console.log(e);
        this.pageSize = e.pageSize;
        this.page = e.pageIndex;
        this.loadDonationList();
      }

      changePageSize(e: any) {
        console.log(e);
        this.pageSize = e.pageSize;
        this.page = e.pageIndex;
        this.loadDonationList();
      }
}
