import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { PageHeaderComponent } from '@shared';
import { ToastrService } from 'ngx-toastr';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatSelectModule } from '@angular/material/select';
import { OfferService } from '../offer.service';
import { ViewDiscountOfferComponent } from '../view-discount-offer/view-discount-offer.component';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';

@Component({
  selector: 'app-discount-offer-list',
  templateUrl: './discount-offer-list.component.html',
  styleUrls: ['./discount-offer-list.component.scss'],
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
  ],
})
export class DiscountOfferListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastrService);
  private readonly offerService = inject(OfferService);
  private readonly businessContext = inject(BusinessContextService);
        private readonly authService = inject(AuthService);
  


  columns: MtxGridColumn[] = [

    {
      header: this.translate.stream('Offer Name'),
      field: 'offerName',
      sortable: true,
      minWidth: 100,
      width: '200px',
    },
    {
      header: this.translate.stream('Discount Percentage'),
      field: 'discountType',
      minWidth: 100,
      width: '150px',
    },
    {
      header: this.translate.stream('Offers'),
      field: 'offer',
      minWidth: 150,
      width: '200px',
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
  sortField = 'offerId';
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
      this.loadOfferList();

    });
  }


loadOfferList() {
  this.isLoading = true;
  const params = {
    page: this.page + 1,
    perPage: this.pageSize,
    sortField: this.sortField,
    sortOrder: this.sortOrder,
    search: this.searchTerm,
    filter: this.filter,
    businessId: this.businessId || 0
  };

  this.offerService.getAllOffersPaging(params).subscribe((res) => {
    console.log(' Offer API Response:', res); // 👈 Debug full response

    if (res && res.data) {
      this.list = res.data;
      this.totalRecords = res.pagination?.totalItems || 0;
      this.page = (res.pagination?.currentPage || 1) - 1;
      this.pageSize = res.pagination?.perPage || this.pageSize;
    } else {
      this.list = [];
      this.totalRecords = 0;
    }

    this.isLoading = false;
  });
}




  add() {
    this.router.navigate(['offer/add-discount-offer']);
  }

  filters() {
    this.showFields = !this.showFields;  // Toggle the visibility of fields when the button is clicked
  }

  edit(record: any) {
    console.log(record);
    this.router.navigate(['/offer/add-discount-offer', record.offerId], {
      state: { offer: record },
    });
  }

  view(record: any) {
    const dialogRef = this.dialog.originalOpen(ViewDiscountOfferComponent, {
      width: '800px',
      data: { ...record, isReadOnly: true },
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadOfferList();
    });
  }

  delete(record: any) {
    this.offerService.deleteOffer(record).subscribe((res) => {
      if (res.status) {
        this.toastService.success('Offer deleted successfully');
        this.loadOfferList();
      } else {
        this.toastService.error('Failed to delete Offer');
      }
    });
  }



  filterSearch() {
    this.loadOfferList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadOfferList();
  }


  changeSelect(e: any) {
    console.log(e);
  }


  changeSort(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadOfferList();
  }

  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadOfferList();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadOfferList();
  }

  onDateRangeChange() {
    const today = new Date();
    if (this.filter.dateRange === 'today') {
      this.filter.startDate = this.filter.endDate = today.toISOString().split('T')[0];
    } else if (this.filter.dateRange === 'last7days') {
      const last7Days = new Date();
      last7Days.setDate(today.getDate() - 7);
      this.filter.startDate = last7Days.toISOString().split('T')[0];
      this.filter.endDate = today.toISOString().split('T')[0];
    } else if (this.filter.dateRange === 'last30days') {
      const last30Days = new Date();
      last30Days.setDate(today.getDate() - 30);
      this.filter.startDate = last30Days.toISOString().split('T')[0];
      this.filter.endDate = today.toISOString().split('T')[0];
    } else {
      this.filter.startDate = '';
      this.filter.endDate = '';
    }
  }


}
