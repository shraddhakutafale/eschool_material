import { Component, inject } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { Router } from '@angular/router';
import { PoService } from 'app/routes/po/po.service';
import { BusinessContextService } from 'app/routes/business-context.service';
import { AuthService } from '@core';
import { ProductService } from 'app/routes/product/product.service';
import { Subscription } from 'rxjs';
import { MatTableDataSource } from '@angular/material/table';
import { SelectionModel } from '@angular/cdk/collections';
import { MatSelectModule } from '@angular/material/select';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-add-stock',
  imports: [  MatDialogModule,
     CommonModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    FormsModule],
  templateUrl: './add-stock.component.html',
  styleUrl: './add-stock.component.scss'
})
export class AddStockComponent {
stockQuantity: number = 0;
isLoading = true;
selectedProductId: number | null = null;
  products: any[] = [];
  businessId: number = 0;
       sortField = 'itemTypeId';
        dataSource = new MatTableDataSource<any>([]);
         selection = new SelectionModel<any>(true, []);
         productDataSource = new MatTableDataSource<any>([]);
       poDataSource = new MatTableDataSource<any>([]);
        
         businessSub!: Subscription;
         totalRecords = 0;
         pageSize = 10;
         page = 0;
         sortOrder = 'desc';
         searchTerm = '';
         filter: any = {};
         showFields = false;
          list: any[] = [];
             
   private readonly translate = inject(TranslateService);
    private readonly toastService = inject(ToastrService);
    private readonly dialog = inject(MtxDialog);
    private readonly router = inject(Router);
    private readonly poService = inject(PoService);
    private readonly businessContext = inject(BusinessContextService);
    private readonly authService = inject(AuthService);
      private readonly productService = inject(ProductService);
    private readonly matDialog = inject(MatDialog);
private readonly dialogRef = inject (MatDialogRef<AddStockComponent>)
    ngOnInit(): void {
    // Fetch logged-in user info and then load the product list
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
      this.loadProductList(); 
     

       // Load list after businessId is available
    });
  }
  save() {
    this.dialogRef.close(this.stockQuantity);  // Return value to parent
  }

  close() {
    this.dialogRef.close();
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
       this.products = filtered; // ✅ directly bind to dropdown
      } else {
        this.products = [];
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

}
