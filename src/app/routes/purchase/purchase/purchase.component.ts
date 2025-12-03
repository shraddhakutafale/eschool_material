import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatOptionModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmDialogComponent } from '@shared/components/confirm-dialog/confirm-dialog.component';
import { AddCustomerComponent } from 'app/routes/customer/add-customer/add-customer.component';
import { CustomerService } from 'app/routes/customer/customer.service';
import { InventoryService } from 'app/routes/inventory/inventory.service';
import { OrderService } from 'app/routes/pos/order.service';

@Component({
  selector: 'app-purchase',
  imports: [
    CommonModule,
    MatCardModule,
    MtxGridModule,
    MatIconModule,
    MatSelectModule,
    MatOptionModule,
    MatTableModule,
    MatAutocompleteModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatTabsModule,
    FormsModule,
    MatButtonModule,
    MatListModule
  ],
  templateUrl: './purchase.component.html',
  styleUrl: './purchase.component.scss'
})
export class PurchaseComponent {

  private readonly inventoryService = inject(InventoryService);
  private readonly translate = inject(TranslateService);
  private readonly customerService = inject(CustomerService);
  private readonly orderService = inject(OrderService);
  private readonly dialog = inject(MtxDialog);
  private cdr = inject(ChangeDetectorRef);

  items : any[] =[];
  orderItems : any[] = [];
  customers : any[] = [];
  customer: any = {};
  filterCustomers : any[] = [];
  localOrders : any[] = [];
  order = {
    orderCode: '',
    orderItems: [],
    totalDiscount: 0,
    totalMRP: 0,
    grandTotal: 0,
    totalTax: 0,
    customer: ''
  };
  searchControl = new FormControl('');

  displayedColumns: string[] = ['itemName', 'mrp', 'quantity', 'discount', 'subTotal'];
  dataSource = new MatTableDataSource<any>([]);
  totalDiscount: number = 0;
  totalPrice: number = 0;

  list: any[] = [];
  isLoading = false;

  constructor(){
    this.loadItems();
    this.loadLastOrders();
    this.loadCustomers();
  }

  selectedOrderIndex = 0; // Track selected tab index

  onOrderChange(index: number) {
    console.log(`Tab changed to: ${index}`);
    this.selectedOrderIndex = index;
  }


  loadLastOrders(): void {
    this.orderService.getLastOrder().subscribe((res: any) => {
      if(res.status){
        let lastOrder = res.data;
        let orderCode = this.generateCode(lastOrder.orderCode);
        this.customer = this.customers[0].customerId;
        let order = {
          orderCode: orderCode,
          orderItems: [],
          totalDiscount: 0,
          totalMRP: 0,
          grandTotal: 0,
          totalTax: 0,
          customer: this.customers[0]
        }
        this.localOrders = [...this.localOrders, order];
        this.cdr.detectChanges();
      }else{
        let orderCode = this.generateCode('');
        console.log(orderCode);
        let order = {
          orderCode: orderCode,
          orderItems: [],
          totalDiscount: 0,
          totalMRP: 0,
          grandTotal: 0,
          totalTax: 0,
          customer: this.customers[0]
        }
        this.localOrders = [...this.localOrders, order];
        this.cdr.detectChanges();
      }

    });
  }

  addLocalOrder() {
    if(this.localOrders.length > 0){
      let orderCode = this.generateCode(this.localOrders[this.localOrders.length - 1].orderCode);
      let order = {
        orderCode: orderCode,
        orderItems: [],
        totalDiscount: 0,
        totalMRP: 0,
        grandTotal: 0,
        totalTax: 0,
        customer: this.customers[0]
      }
      this.localOrders = [...this.localOrders, order];
    }
  }

  deleteOrder(order: any) {
    if(this.localOrders.length > 1){
      this.dialog.originalOpen(ConfirmDialogComponent,{
        data: {
          title: "Confirm Delete",
          content: "Are you sure you want to delete this order?",
        }
      }).afterClosed().subscribe((res: any) => {
        if(res){
          this.localOrders.splice(this.localOrders.indexOf(order), 1);
          console.log(this.localOrders);
        }
      })

    }
  }

  generateCode(lastCode: string): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0'); // Ensure two digits (01-12)

    // Retrieve the last saved sequence
    const lastData = lastCode ? lastCode : '';
    if (lastData) {
      const lastSeq = parseInt(lastData.split('-')[1], 10);
      return `${year}${month}-${String(lastSeq + 1).padStart(4, '0')}`;
    }else{
      return `${year}${month}-0001`;
    }
  }

  getDiscount(row: any) {
    if(row.item.discountType === 'Percentage'){
      return (row.item.mrp * row.quantity) * (row.item.discount / 100);
    }else{
      return (row.quantity * row.item.discount);
    }
  }

  getSubTotal(row: any) {
    return (row.item.mrp * row.quantity) - this.getDiscount(row);
  }

  saveOrder(index: number) {
    console.log(this.localOrders);
  }

  cancelOrder(index: number) {

  }

  getOrderTotal(index: number) {
    return this.localOrders[index].orderItems.reduce((acc: any, row: any) => {
      if (row.quantity > 0) {
        // Calculate total MRP (before discount)
        const itemTotalMRP = row.item.mrp * row.quantity;
        acc.totalMRP += itemTotalMRP;

        // Calculate total discount based on type
        let totalDiscount = 0;
        if (row.item.discountType === 'Amount') {
          totalDiscount = row.item.discount * row.quantity;
        } else if (row.item.discountType === 'Percentage') {
          totalDiscount = itemTotalMRP * (row.item.discount / 100);
        }
        acc.totalDiscount += totalDiscount;

        // Calculate tax based on GST percentage
        const totalTax = (itemTotalMRP - totalDiscount) * (row.item.gstPercentage / 100);
        acc.totalTax += totalTax;

        const grandTotal = itemTotalMRP - totalDiscount;
        acc.grandTotal += grandTotal;
      }

      return acc;
    }, { totalDiscount: 0, totalMRP: 0, grandTotal: 0, totalTax: 0 });
  }

  loadCustomers(): void {
    this.customerService.getAllCustomer().subscribe((res: any) => {
      this.customers = res.data;
      this.filterCustomers = this.customers;
    });
  }

  searchCustomer(e: any) {
    this.filterCustomers = this.customers.filter(
      item => item.name.toLowerCase().includes(e.target.value.toLowerCase())
    );
  }

  addCustomer() {
    const dialogRef = this.dialog.originalOpen(AddCustomerComponent, {
      width: '800px',
      data: { },
    });

    dialogRef.afterClosed().subscribe(() => {
      this.loadCustomers();
    });
  }

  loadItems(): void {
    this.inventoryService.getAllItem().subscribe((res: any) => {
      this.items = res.data;
    });
  }

  selectOption() {
    const selected = this.items.find(
      item => item.itemName.toLowerCase() === this.searchControl.value?.toLowerCase()
    );
    if (selected) {
      const orderItem = {
        item: selected,
        quantity: 1
      };
      const existingItemIndex = this.localOrders[this.selectedOrderIndex].orderItems.findIndex((order:any) => order.item.itemId === orderItem.item.itemId);

      if (existingItemIndex >= 0) {
        // Item exists, update the quantity
        this.localOrders[this.selectedOrderIndex].orderItems[existingItemIndex].quantity += orderItem.quantity;
      } else {
        // Item doesn't exist, add it
        this.localOrders[this.selectedOrderIndex].orderItems = [...this.localOrders[this.selectedOrderIndex].orderItems, orderItem];
      }

      // Ensure data is updated after modification
      console.log(this.localOrders[this.selectedOrderIndex].orderItems);
    }
  }


  printReceipt() {
    console.log('Print Receipt');
  }
}
