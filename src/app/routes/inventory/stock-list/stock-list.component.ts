import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { SelectionModel } from '@angular/cdk/collections';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { PageHeaderComponent } from '@shared';
import { PoService } from 'app/routes/po/po.service';
import { AssignShiftComponent } from 'app/routes/course/assign-shift/assign-shift.component';
import { AssignSubjectComponent } from 'app/routes/course/assign-subject/assign-subject.component';
import { AssignFeeComponent } from 'app/routes/course/assign-fee/assign-fee.component';
import { MatProgressBar } from '@angular/material/progress-bar';
import { Subscription } from 'rxjs';
import { BusinessContextService } from 'app/routes/business-context.service';
import { AuthService } from '@core';
import { ProductService } from 'app/routes/product/product.service';
import { AddStockComponent } from './add-stock/add-stock.component';
import { MatDialog } from '@angular/material/dialog';


@Component({
  selector: 'app-stock-list',
  templateUrl: './stock-list.component.html',
  styleUrls: ['./stock-list.component.scss'],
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
    MatTableModule,
    MatSortModule,
    MatProgressBar
  ],
})
export class StockListComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly toastService = inject(ToastrService);
  private readonly dialog = inject(MtxDialog);
  private readonly router = inject(Router);
  private readonly poService = inject(PoService);
  private readonly businessContext = inject(BusinessContextService);
  private readonly authService = inject(AuthService);
    private readonly productService = inject(ProductService);
  private readonly matDialog = inject(MatDialog);



  displayedColumns: string[] = [
    'select', 'itemName', 'inStock', 'quantity', 'stockStatus', 'minimumStock','action'
  ];
  dataSource = new MatTableDataSource<any>([]);
  selection = new SelectionModel<any>(true, []);
  productDataSource = new MatTableDataSource<any>([]);
poDataSource = new MatTableDataSource<any>([]);
  isLoading = true;
  businessId: number = 0;
  businessSub!: Subscription;
  totalRecords = 0;
  pageSize = 10;
  page = 0;
  sortOrder = 'desc';
  searchTerm = '';
  filter: any = {};
  showFields = false;
   list: any[] = [];
        sortField = 'itemTypeId';





  // ngOnInit() {
  //   this.authService.user().subscribe((user) => {
  //     this.businessId = user?.businessId || 0;
  //     this.loadPoList();

  //     this.isLoading = false;

  //   });
  // }
  ngOnInit(): void {
    // Fetch logged-in user info and then load the product list
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
      this.loadProductList(); 
      this.loadPoList();
      this.isLoading = false;

       // Load list after businessId is available
    });
  }

  toggleRow(row: any) {
    this.selection.toggle(row);
  }

  toggleAllRows(event: any) {
    event ? this.selection.select(...this.dataSource.data) : this.selection.clear();
  }

  isAllSelected(): boolean {
    return this.selection.selected.length === this.dataSource.data.length;
  }

  isSomeSelected(): boolean {
    return this.selection.selected.length > 0 && this.selection.selected.length < this.dataSource.data.length;
  }
loadProductList() {
  this.isLoading = true;

  const params = {
    page: this.page + 1,
    perPage: this.pageSize,
    sortField: this.sortField,
    sortOrder: this.sortOrder,
    search: this.searchTerm,
    filter: this.filter,
    itemTypeId: 3,
    businessId: parseInt(this.businessId as any, 10) || 0
  };

  this.productService.getAllProductPaging(params).subscribe(
    (res: any) => {
      if (res && res.data) {
        const filtered = res.data.filter((p: any) => Number(p.itemTypeId) === 3);
        this.list = filtered;
        this.productDataSource.data = filtered;  // Product table
      } else {
        this.list = [];
        this.productDataSource.data = [];
      }

      this.totalRecords = res.pagination?.totalItems || 0;
      this.page = (res.pagination?.currentPage || 1) - 1;
      this.pageSize = res.pagination?.perPage || 10;

      this.isLoading = false;
    },
    (error: any) => {
      console.error('Error fetching products:', error);
      this.isLoading = false;
    }
  );
}





loadPoList() {
  this.isLoading = true;

  const params = {
    page: this.page + 1,
    perPage: this.pageSize,
    sortOrder: this.sortOrder,
    search: this.searchTerm,
    filter: this.filter,
    businessId: parseInt(this.businessId as any, 10) || 0
  };

  this.poService.getAllPoPaging(params).subscribe({
    next: (response) => {
      const poQuantities: Record<string, number> = {};

      // Extract PO quantities per itemId
      response.data.forEach((po: any) => {
        if (po.items && po.items.length > 0) {
          po.items.forEach((itemObj: any) => {
            const itemId = itemObj.item?.itemId;
            const quantity = Number(itemObj.quantity) || 0;

            if (itemId) {
              poQuantities[itemId] = (poQuantities[itemId] || 0) + quantity;
            }
          });
        }
      });

      // Merge PO quantities into products
      this.productDataSource.data = this.productDataSource.data.map((product: any) => ({
        ...product,
        quantity: poQuantities[product.itemId] || 0
      }));

      this.isLoading = false;
    },
    error: (error) => {
      console.error('Error fetching PO list:', error);
      this.toastService.error('Failed to load PO list');
      this.isLoading = false;
    }
  });
}




add() {
  const dialogRef = this.matDialog.open(AddStockComponent, {
    width: '400px',
    disableClose: true,
    data: { products: this.productDataSource.data }  // Pass product list here
  });

  dialogRef.afterClosed().subscribe(result => {
    if (result) {
      console.log('Stock added:', result);
      // Handle saving stock or refreshing list
    }
  });
}



  

  edit(record: any) {
    this.router.navigate(['/stock/add-stock', record.itemId], { state: { stock: record } });
  }



  filters() {
    this.showFields = !this.showFields;
  }

  filterSearch() {
    this.loadPoList();
  }

  clearFilter() {
    this.searchTerm = '';
    this.filter = {};
    this.loadPoList();
  }

  changePage(e: any) {
    this.pageSize = e.pageSize;
    this.page = e.pageIndex;
    this.loadPoList();
  }

  assignDialog(component: any, value: any) {
    const dialogRef = this.dialog.originalOpen(component, { width: '600px', data: value });
    dialogRef.afterClosed().subscribe(() => this.loadPoList());
  }

  assignFee(value: any) {
    this.assignDialog(AssignFeeComponent, value);
  }

  assignShift(value: any) {
    this.assignDialog(AssignShiftComponent, value);
  }

  assignSubject(value: any) {
    this.assignDialog(AssignSubjectComponent, value);
  }

}
