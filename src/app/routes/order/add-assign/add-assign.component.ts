import { Component, Inject, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { ProductService } from '../../product/product.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatOptionModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CustomerService } from 'app/routes/customer/customer.service';
import { OrderService } from 'app/routes/pos/order.service';

@Component({
  selector: 'app-add-assign',
  imports: [CommonModule,
        MatDialogModule,
        MatButtonModule,
        MatFormFieldModule,
        MatSelectModule,
        MatCardModule,
        MatOptionModule,
        MatIconModule,
        MatInputModule,
        ReactiveFormsModule,
        MatTooltipModule,
        MatCardModule,],
  templateUrl: './add-assign.component.html',
  styleUrl: './add-assign.component.scss'
})
export class AddAssignComponent {
   private fb = inject(FormBuilder);
    private dialogRef = inject(MatDialogRef<AddAssignComponent>);
    private readonly orderService = inject(OrderService);
    private readonly customerService = inject(CustomerService);
    private readonly toastService = inject(ToastrService);
    private readonly router = inject(Router);
    assignForm: FormGroup;
    
  list: any[] = [];
  isLoading = true;

  totalRecords = 0;
  pageSize = 10;
  page = 0;
  sortField = 'customerId';
  sortOrder = 'asc';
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
  selectedUsers: any;
  itemId: any;
 
    constructor(@Inject(MAT_DIALOG_DATA) public data:any) {
      this.selectedUsers = data.selectedUsers;
        this.assignForm = this.fb.group({
          assignBy: [''],
        });
        this.loadCustomerList()
        
    }


    loadCustomerList() {
      this.isLoading = true;
      const params = {
        page: this.page + 1,  // API expects 1-based index
        perPage: this.pageSize,
        sortField: this.sortField,
        sortOrder: this.sortOrder,
        search: this.searchTerm,
        filter: this.filter,
      };
      this.customerService.getAllCustomerPaging(params).subscribe((res) => {
        this.list = res.data;
        this.totalRecords = res.pagination.totalItems;
        this.page = res.pagination.currentPage - 1;
        this.pageSize = res.pagination.perPage;
        this.isLoading = false;
      });
    }
  
    onSubmit(): void {
      // // Implement onSubmit
      // console.log(this.assignForm.value);
      // console.log(this.data);
      // const userBusinesses: any[] = [];
      // this.data.forEach((element: any) => {
      //   userBusinesses.push({
      //     businessId: this.assignForm.value.businessId,
      //     userId: element.userId
      //   });
      // });
      // this.orderService.assignVendor(userBusinesses).subscribe((res: any) => {
      //   this.dialogRef.close(res);
      // });
  
    }
  
  
    onClose(): void {
      this.dialogRef.close();
    }

}
