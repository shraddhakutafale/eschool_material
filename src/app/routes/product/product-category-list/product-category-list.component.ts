import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardContent, MatCardModule } from '@angular/material/card';
import { MatOptionModule, MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterModule } from '@angular/router';
import { MtxDialogModule, MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { AddAssignComponent } from 'app/routes/order/add-assign/add-assign.component';
import { ToastrService } from 'ngx-toastr';
import { ProductService } from '../product.service';
import { ViewProductComponent } from '../view-product/view-product.component';
import { MatPaginator } from '@angular/material/paginator';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { PageHeaderComponent } from '@shared';
import { InventoryService } from 'app/routes/inventory/inventory.service';
import { AuthService } from '@core';

@Component({
  selector: 'app-product-category-list',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatRadioModule,
    MatIconModule,
    MtxGridModule,
    PageHeaderComponent,
    RouterModule,
    MatPaginator,
    MatCardModule,
    MatCardContent,
    MatSelectModule,
  ],
  templateUrl: './product-category-list.component.html',
  styleUrl: './product-category-list.component.scss',
})
export class ProductCategoryListComponent {
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(MtxDialog);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly toastService = inject(ToastrService);
  private readonly inventoryService = inject(InventoryService);
  private readonly authService = inject(AuthService);

  columns: MtxGridColumn[] = [
    {
      header: this.translate.stream('Category Name'),
      field: 'itemCategoryName',
      sortable: true,
      disabled: true,
      minWidth: 200,
      width: '100px',
    },
    {
      header: this.translate.stream('Gst'),
      field: 'gstTax',
      minWidth: 100,
    },
    {
      header: this.translate.stream('HSN Code'),
      field: 'hsnCode',
      minWidth: 100,
    },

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

  businessId: number = 0;

  itemCategories: any[] = [];
  isLoading = true;
  totalRecords = 0;
  pageSize = 10;
  page = 0;
  sortField = 'itemTypeId';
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
    this.authService.user().subscribe((user: any) => {
      this.businessId = user.businessId;
      this.loadItemCategories();
    });
    this.isLoading = false;
  }

  add() {
    this.router.navigate(['product/add-category']); // Change '/add-product' to the correct route
  }

  edit(value: any) {
    console.log(value);
    //  this.router.navigateByUrl('product/add-product')
    this.router.navigate(['/product/add-category', value.itemCategoryId], {
      state: { category: value },
    });
  }

  view(value: any) {
    const dialogRef = this.dialog.originalOpen(ViewProductComponent, {
      width: '600px',
      data: value, // Pass student details to the View component
    });

    dialogRef.afterClosed().subscribe(() => {
      console.log('View dialog closed');
    });
  }

  assign() {
    const dialogRef = this.dialog.originalOpen(AddAssignComponent, {
      width: '600px',
      data: {}, // Pass student details to the View component
    });

    dialogRef.afterClosed().subscribe(() => {
      console.log('View dialog closed');
    });
  }

  delete(record: any) {
    this.productService.deleteCategory(record).subscribe(() => {
      this.loadItemCategories();
    });
  }

  filters() {
    this.showFields = !this.showFields; // Toggle the visibility of fields when the button is clicked
  }

  filterSearch() {
    this.loadItemCategories();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadItemCategories();
  }

  changeSelect(e: any) {
    console.log(e);
  }

  changeSort(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadItemCategories();
  }

  changePage(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadItemCategories();
  }

  changePageSize(e: any) {
    console.log(e);
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadItemCategories();
  }

  // onDateRangeChange() {
  //   const today = new Date();
  //   if (this.filter.dateRange === 'today') {
  //     this.filter.startDate = this.filter.endDate = today.toISOString().split('T')[0];
  //   } else if (this.filter.dateRange === 'last7days') {
  //     const last7Days = new Date();
  //     last7Days.setDate(today.getDate() - 7);
  //     this.filter.startDate = last7Days.toISOString().split('T')[0];
  //     this.filter.endDate = today.toISOString().split('T')[0];
  //   } else if (this.filter.dateRange === 'last30days') {
  //     const last30Days = new Date();
  //     last30Days.setDate(today.getDate() - 30);
  //     this.filter.startDate = last30Days.toISOString().split('T')[0];
  //     this.filter.endDate = today.toISOString().split('T')[0];
  //   } else {
  //     this.filter.startDate = '';
  //     this.filter.endDate = '';
  //   }
  // }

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
    this.loadItemCategories();
  }

  loadItemCategories(): void {
    let body = {
      businessId: this.businessId,
    };
    this.inventoryService.getAllItemCategory(body).subscribe((response: any) => {
      this.itemCategories = response.data.filter(item => item.itemTypeId == 3);
      console.log(this.itemCategories);
    });
  }
}
