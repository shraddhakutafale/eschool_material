import {
  Component,
  AfterViewInit,
  ElementRef,
  Renderer2,
  ViewChild,
  Inject,
  inject,
} from '@angular/core';
import { InventoryService } from 'app/routes/inventory/inventory.service';
import { CommonModule } from '@angular/common';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { ProductService } from 'app/routes/product/product.service';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { environment } from '@env/environment';
import { MatSelectModule } from '@angular/material/select';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { MatCardModule } from '@angular/material/card';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CustomerService } from 'app/routes/customer/customer.service';
import { OrderService } from '../order.service';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { ViewOrderComponent } from '../view-order/view-order.component';
import { AuthService } from '@core';


@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [
    CommonModule,
    MatSelectModule,
    MatOptionModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatCardModule,
    MatIconModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    ReactiveFormsModule,
    MatTooltipModule,
    MatCardModule,
    MtxDialogModule,
    MatAutocompleteModule
  ],
  templateUrl: './pos.component.html',
  styleUrls: ['./pos.component.scss'],
})
export class PosComponent implements AfterViewInit {
  private dialog = new MtxDialog();
  private readonly productService = inject(ProductService);
  private readonly toastService = inject(ToastrService);
  private readonly customerService = inject(CustomerService);
  private readonly orderService = inject(OrderService);
  private readonly inventoryService = inject(InventoryService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);




  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  // @Inject(MAT_DIALOG_DATA) public data: any;

  public path: string = environment.uploadUrl;
  itemCategories: any[] = [];
  selectedCustomer: any;
  customers = [];
  allItems: any[] = [];
  filteredItems: any[] = [];
  selectedCategory: number | null = null;
  item: any[] = [];
  list: any[] = [];
  orderForm: FormGroup;
  orderList: any[] = [];
  orderNo: string = '';
  businessId: number = 0;



  constructor(
  ) {
    this.orderForm = this.fb.group({
      items: this.fb.array([]) // FormArray to hold items in the order
    });
  }

ngOnInit(): void {
  // Fetch logged-in user details
  this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;



    // Now load customers and items AFTER we have the businessId
    this.loadCustomers();
    this.loadItems();  // Call here to ensure businessId is available

    this.generateOrderNumber();
  });
}

  generateOrderNumber() {
    const date = new Date();
    const datePart = date.toISOString().slice(0, 10).replace(/-/g, ''); // e.g. 20250410
    const sequence = Math.floor(Math.random() * 9999) + 1;
    const padded = sequence.toString().padStart(4, '0');

    this.orderNo = `#ORD-${datePart}-${padded}`;
  }


  get items(): FormArray {
    return this.orderForm.get('items') as FormArray;
  }

  addToOrder(product: any) {
    const exists = this.items.controls.find(ctrl => ctrl.value.itemName === product.itemName);
    if (exists) return;

    const group = this.fb.group({
      itemId:[product.itemId],
      itemName: [product.itemName],
      itemCode: [''],
      unitName: [''],
      unitSize: [''],
      quantity: [product.quantity || 1],
      rate: [product.mrp],
      amount: [product.mrp]
    });
    this.items.push(group);
  }


  // placeOrder() :void {
  //   console.log('this.orderList')
  //   if (this.orderForm.invalid || this.orderList.length === 0) {
  //     alert('Please select a customer and add at least one item.');
  //     return;
  //   }

  //   const orderPayload = {
  //     customerId: this.orderForm.value.customerId,
  //     items: this.orderList.map(order => ({
  //       itemId: order.itemId,
  //       quantity: order.quantity,
  //       rate: order.rate
  //     }))
  //   };

  //   console.log('Order to be submitted:', orderPayload);

  //   // You can call your service here
  //   // this.orderService.saveOrder(orderPayload).subscribe(...)
  // }

  // placeOrder() {
  //   if (this.orderForm.valid && this.selectedCustomer) {
  //     const data = {
  //       customerId: this.selectedCustomer,
  //       items: this.orderForm.value.items,
  //       total: this.getTotalAmount()
  //     };
  //     console.log('Order placed ✅', data);
  //     // Send to API here
  //   } else {
  //     console.warn('Form invalid or customer not selected');
  //   }
  // }

  // placeOrder(): void {
  //   this.orderForm.markAllAsTouched();
  //   if (this.orderForm.valid) {
  //     const data = {
  //       customerId: this.selectedCustomer,
  //       items: this.orderForm.value.items,
  //       total: this.getTotalAmount()
  //     };

  //     // Check if productId exists to decide whether to update or add
  //     if (this.orderForm.value.orderId) {
  //       // Update existing product
  //       this.orderService.updateOrder(this.orderForm.value).subscribe((res) => {
  //         if (res.status) {
  //           this.toastService.success('Ordert updated successfully');
  //           this.router.navigate(['/order/list-order']);
  //         } else {
  //           this.toastService.error('Order not updated');
  //         }
  //       });
  //     } else {
  //       // Add new product
  //       this.orderService.addOrder(this.orderForm.value).subscribe((res) => {
  //         if (res.status) {
  //           this.toastService.success('Order added successfully');
  //           this.router.navigate(['/order/list-order']);

  //         } else {
  //           this.toastService.error('Order not added');
  //         }
  //       });
  //     }
  //   } else {
  //     console.log('Form is invalid');
  //   }
  // }
  placeOrder(): void {
    this.orderForm.markAllAsTouched();

    if (this.orderForm.valid && this.selectedCustomer) {
      const orderDate = new Date(); // current date
      const orderNo = this.orderNo ; // generate unique order number

      const orderData = {
        orderId: this.orderForm.value.orderId || null,
        orderNo: orderNo,
        orderDate: orderDate,
        businessNameFor: this.selectedCustomer.name,   // ✅ only name here
        email: this.selectedCustomer.emailId,            // ✅ separate
        mobileNo: this.selectedCustomer.mobileNo,      // ✅ separate
        addressFor:this.selectedCustomer.address,
        total: this.getTotalAmount(),
        items: this.orderForm.value.items // array of order_details
      };

      // Add new order
      if (!orderData.orderId) {
        this.orderService.addOrder(orderData).subscribe((res) => {
          if (res.status) {
            this.toastService.success('Order added successfully');
            this.router.navigate(['/order/list-order']);
          } else {
            this.toastService.error('Order not added');
          }
        });
      } else {
        // Update existing order
        this.orderService.updateOrder(orderData).subscribe((res) => {
          if (res.status) {
            this.toastService.success('Order updated successfully');
            this.router.navigate(['/order/list-order']);
          } else {
            this.toastService.error('Order not updated');
          }
        });
      }
    } else {
      console.warn('Form is invalid or customer not selected');
    }
  }

  // saveToLocalStorage() {
  //   localStorage.setItem('orderList', JSON.stringify(this.orderList));
  // }

  // addToOrder(product: any) {
  //   let existingItem = this.orderList.find(item => item.itemName === product.itemName);
  //   if (!existingItem) {
  //     this.orderList.push({ ...product, quantity: 1 });
  //   }
  //   // this.saveToLocalStorage();
  // }

  // addToOrder(item: any) {
  //   const existing = this.orderList.find(o => o.itemId === item.itemId);
  //   if (existing) {
  //     existing.quantity += 1;
  //   } else {
  //     this.orderList.push({
  //       itemId: item.itemId,
  //       itemName: item.itemName,
  //       rate: item.rate,
  //       quantity: 1
  //     });
  //   }
  // }

  increaseProductQty(product: any) {
    product.quantity = (product.quantity || 1) + 1;
  }

  decreaseProductQty(product: any) {
    if (product.quantity && product.quantity > 1) {
      product.quantity -= 1;
    }
  }

  increaseQuantity(i: number) {
    const item = this.items.at(i);
    const qty = item.get('quantity')?.value || 0;
    item.get('quantity')?.setValue(qty + 1);
    this.calculateAmount(i);
  }

  decreaseQuantity(i: number) {
    const item = this.items.at(i);
    const qty = item.get('quantity')?.value || 0;
    if (qty > 1) {
      item.get('quantity')?.setValue(qty - 1);
      this.calculateAmount(i);
    }
  }






  calculateAmount(i: number) {
    const item = this.items.at(i);
    const quantity = item.get('quantity')?.value || 0;
    const rate = item.get('rate')?.value || 0;
    const amount = quantity * rate;
    item.get('amount')?.setValue(amount);
  }

  getTotalAmount(): number {
    return this.items.controls.reduce((acc, curr) => {
      return acc + (curr.get('amount')?.value || 0);
    }, 0);
  }

  removeItem(i: number) {
    this.items.removeAt(i);
  }

  calculateTotalPrice() {
    const total = this.orderList.reduce((sum, item) => sum + (item.mrp * item.quantity), 0);
    this.orderForm.patchValue({
      totalPrice: total
    });
  }

  ngAfterViewInit(): void {
    this.loadItemCategories();
    this.loadItems();
  }

  loadItemCategories(): void {
    let body = {
      businessId: this.businessId
    };
    this.inventoryService.getAllItemCategory(body).subscribe((response: any) => {
      this.itemCategories = response.data;
    });
  }

  loadCustomers() {
    this.customerService.getAllCustomer().subscribe(
      (response: any) => {
        this.customers = response.data;
      },
      (error) => {
        console.error('Error fetching customers:', error);
      }
    );
  }

  loadItems(): void {
     let params={
    businessId:this.businessId,
    itemTypeId: 3
  }
    this.productService.getAllProduct(params).subscribe((response: any) => {
      this.item = response.data.filter((item: any) => item.itemTypeId == 3);
      this.filteredItems = [...this.item];
    });
  }






  filterByCategory(categoryId: any) {
    this.selectedCategory = categoryId;
    this.filteredItems = this.item.filter(item => item.itemCategoryId === categoryId);
  }

  // viewOrders(){
  //   const dialogRef = this.dialog.originalOpen(ViewOrderComponent, {
  //     width: '800px',
  //     data: {},
  //   });

  //   dialogRef.afterClosed().subscribe((updatedSubject) => {
  //     this.loadItems();
  //   });
  // }
  viewOrders() {
    const dialogRef = this.dialog.originalOpen(ViewOrderComponent, {
      width: '1000px',     // 👈 Increase width here (try 1000px or even 90%)
      height: '90vh',      // 👈 Optional: make it taller if needed
      maxWidth: '95vw',    // 👈 Ensures responsiveness
      data: { orders: this.item },           // your order data can be passed here
      panelClass: 'custom-dialog-container' // optional class for advanced styling
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadItems(); // Refresh list after closing
    });
  }


}
