import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, FormsModule, ReactiveFormsModule, FormArray, Validators } from '@angular/forms';
import { MatAutocomplete, MatAutocompleteModule, MatOption } from '@angular/material/autocomplete';
import { MatOptionModule } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { AuthService } from '@core';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { BusinessContextService } from 'app/routes/business-context.service';
import { AddCustomerDialogComponent } from 'app/routes/customer/add-customer-dialog/add-customer-dialog.component';
import { CustomerService } from 'app/routes/customer/customer.service';
import { PoService } from 'app/routes/po/po.service';
import { OrderService } from 'app/routes/pos/order.service';
import { AddProductDialogComponent } from 'app/routes/product/add-product-dialog/add-product-dialog.component';
import { ProductService } from 'app/routes/product/product.service';
import { AddGstComponent } from 'app/routes/quote/add-gst/add-gst.component';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-add-order',
  imports: [FormsModule, CommonModule,ReactiveFormsModule, MatAutocompleteModule,
    MatFormFieldModule],
  templateUrl: './add-order.component.html',
  styleUrl: './add-order.component.scss'
})
export class AddOrderComponent {
  orderForm:FormGroup<any>;
  private fb = inject(FormBuilder);
  private readonly poService= inject(PoService);
  private readonly toastService = inject(ToastrService);
  private readonly orderService = inject(OrderService);
  private readonly customerService = inject(CustomerService);
  private readonly router = inject(Router);
  private readonly productService= inject(ProductService);
  private readonly businessContext = inject(BusinessContextService);
    private readonly authService = inject(AuthService);
  

  private dialog = inject(MtxDialog);
  // Initialize counts to track the number of email and PAN fields added
  emailCount: number = 0;
  panCount: number = 0;

  emailCount1: number = 0;
  panCount1: number = 0;
  // Calculation properties
  totalItems: number = 0;
  totalPrice: number = 0;
  discount: number = 0;  // 10% discount
  taxPercentage: number = 0;  // Assuming tax is 0% for now
  subTotal: number = 0;
  taxAmount: number = 0;
  total: number = 0;
  gstTax: number = 0;
  totalPayableAmount: number=0;
  discountType:any;
  filteredItems:any[]=[];
  customer:any[]=[]
  list:any[]=[]
  order:any;
  selectedcustomer: any = '';
  gstPercentage: any = '0';
  gstAmount: number = 0;
  businessId: number = 0;
  businessSub!: Subscription;
   itemTypeId: number = 3;

  constructor() {

    // this.addNewSection();  // Initially add one section
  }

  ngOnInit(): void {
  const order = history.state.order;

  // Fetch businessId first
  this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
    this.itemTypeId = 3; // Fixed type, you can make dynamic if needed

    // Pre-fill form based on edit or create mode
    if (order) {
      console.log('Editing order with data:', order);
      this.order = order;
      this.createForm();  // Pre-fill with existing order
    } else {
      console.log('Creating a new order');
      this.createForm();  // Empty form
    }

    // After businessId is loaded, load data
    this.loadCustomerList();
    this.loadProductList(); // Will use businessId & itemTypeId
  });
}


  createForm(): void {
    if (this.order) {
      this.orderForm = this.fb.group({
            orderId:(this.order.orderId),
            orderNo: (this.order.orderNo),
            orderDate: (this.order.orderDate),
            businessNameFor: (this.order.businessNameFor),
            mobileNo:(this.order.mobileNo),
            email:(this.order.email),
            vendor: (this.order.vendor),
            address: (this.order.address),
            items: this.fb.array([this.createItem()]),
            totalItems: (this.order.totalItem),
            totalPrice: (this.order.totalPrice),
            total: (this.order.total),
            discount:(this.order.discount),
            gstTax:(this.order.gstTax),
            totalPayableAmount:(this.totalPayableAmount),
            discountType:(this.order.discountType),
            businessId:(this.order.businessId)

      });
      this.populateItems();
      this.removeItem(0);

    } else {
         this.orderForm = this.fb.group({
          orderNo: new FormControl('', Validators.required),
          orderDate: new FormControl('', Validators.required),
          businessNameFor: new FormControl('', Validators.required),
          mobileNo:new FormControl(''),
          email:new FormControl(''),
          vendor: new FormControl(''),
          address: new FormControl(''),
          items: this.fb.array([this.createItem()]),
          totalItems: new FormControl(''),
          totalPrice: new FormControl(''),
          total: new FormControl(''),
          discount:new FormControl(''),
          gstTax:new FormControl(''),
          discountType:new FormControl(''),
          businessId:new FormControl(''),
      });

    }
    this.orderForm.valueChanges.subscribe(() => {
      this.calculatePricing();
      this.orderForm.patchValue({
      totalItems: this.totalItems ,
      totalPrice: this.totalPrice,
      total: this.total,
      discount: this.discount,
      gstTax: this.gstTax,
      totalPayableAmount:this.totalPayableAmount,
      discountType:this.discountType,
      businessId:this.businessId
    });
    });
  }

  populateItems(): void {
    if (this.order.items && this.order.items.length > 0) {
      this.order.items.forEach((itemData) => {
        const item = itemData.item;
        const newItem = this.fb.group({
          itemId: item.itemId,
          itemName: [item?.itemName, Validators.required],
          itemCode: [item?.sku],
          unitName: [item?.unitName],
          unitSize: [item?.unitSize],
          quantity: [itemData.quantity, [Validators.required, Validators.min(1)]],
          rate: [itemData.rate, [Validators.required, Validators.min(0)]],
          amount: [itemData.amount, Validators.required],
          discount: [item.discount],  // Fetch from item_mst
          gstTax: [item.gstTax],  // Fetch from category
         discountType:[item.discountType]
        });

        (this.orderForm.get('items') as FormArray).push(newItem);
      });
    }
    }




    // Helper method to create a new item form group
    createItem(itemId?: number, itemCode?: string, itemName?: string, unitName?: string,unitSize?: string, quantity?: number, rate?: number, amount?: number,discount?:number,gstTax?:number,discountType?:string): FormGroup {
      return this.fb.group({
        itemId: [itemId],
        itemCode: [itemCode],
        itemName: [itemName],
        unitName: [unitName],
        unitSize: [unitSize],
        quantity: [quantity],
        rate: [rate],
        amount: [amount], // Amount is read-only, can be computed dynamically
        discount:[discount],
        gstTax:[gstTax],
        discountType:[discountType],
      });
    }

   // Getter for 'items' FormArray
   get items(): FormArray {
    return this.orderForm.get('items') as FormArray;
  }

getDetailsOfItem(item: any, index: number): void {

  const itemObj = this.filteredItems.find((obj: { itemName: any; }) => obj.itemName === item.itemName);
  let items = this.orderForm.get('items') as FormArray;
  items.at(index).patchValue({
    itemId: itemObj.itemId,
    itemCode: itemObj.sku,
    itemName: itemObj.itemName,
    unitName: itemObj.unitName,
    unitSize: itemObj.unitSize,
    quantity: 1,
    rate: parseFloat((itemObj.mrp / (1 + itemObj.gstTax / 100)).toFixed(2)), // Base rate excluding GST
    amount: itemObj.mrp*1,
    discount: itemObj.discount,  // Fetch from item_mst
    // gstTax: itemObj.gstTax, // Fetch from category
    gstTax: itemObj.gstTax,        // ₹ value
    gstPercent: itemObj.gstTax, // % value (like 18)
    discountType:itemObj.discountType
  });
  this.filteredItems = this.list;
  console.log(this.filteredItems);

}
// Add a new item to the FormArray
addNewItem(): void {
  const items = this.orderForm.get('items') as FormArray;
  items.push(this.createItem());
}

// Remove an item from the FormArray
removeItem(index: number): void {
  const items = this.orderForm.get('items') as FormArray;
  items.removeAt(index);
}




calculateAmount(index: number): void {
const items = this.orderForm.get('items') as FormArray;
const itemGroup = items.at(index);
const quantity = itemGroup?.get('quantity')?.value;
const gstTax =itemGroup?.get('gstTax')?.value;
const amount = parseFloat(itemGroup?.get('amount')?.value || '0');
const gstPercent = parseFloat(itemGroup?.get('gstTax')?.value || '0');

// Calculate base price (excluding GST)
const basePrice = amount / (1 + gstPercent / 100);

// Calculate GST amount
const gstAmount = amount - basePrice;

// Calculate rate (base price per unit)
const rate = basePrice * quantity;

// Set values in the form group
itemGroup?.get('rate')?.setValue(rate);
itemGroup?.get('gstTax')?.setValue(gstAmount);

this.calculatePricing(); // Recalculate totals
}



calculatePricing() {
const items = this.orderForm.get('items') as FormArray;

this.totalItems = 0;
this.totalPrice = 0;
this.discount = 0;
this.gstTax = 0;
this.totalPayableAmount = 0;

let totalGstPercent = 0;
let gstItemCount = 0;

items.controls.forEach(itemGroup => {
const quantity = parseFloat(itemGroup.get('quantity')?.value || '0');
const amount = parseFloat(itemGroup.get('amount')?.value || '0');
const gstPercent = parseFloat(itemGroup.get('gstTax')?.value || '0');
const discountValue = parseFloat(itemGroup.get('discount')?.value || '0');
const discountType = itemGroup.get('discountType')?.value;

// Base price (before GST)
const basePrice = amount / (1 + gstPercent / 100);
const totalBasePrice = basePrice * quantity;

// GST amount
const totalGst = amount - basePrice;

// Discount
let discountAmount = 0;
if (discountType === 'Percentage') {
  discountAmount = (discountValue / 100) * totalBasePrice;
} else if (discountType === 'Flat') {
  discountAmount = discountValue;
}

// Final Payable
const finalPayable = totalBasePrice - discountAmount + totalGst;

// Totals
this.totalItems += quantity;
this.totalPrice += totalBasePrice;
this.gstTax += totalGst;
this.discount += discountAmount;
this.totalPayableAmount += finalPayable;

if (gstPercent > 0) {
  totalGstPercent += gstPercent;
  gstItemCount++;
}
});

// Average GST percentage
this.gstPercentage = gstItemCount > 0 ? totalGstPercent / gstItemCount : 0;
this.gstAmount = this.gstTax;

console.log("GST Percent:", this.gstPercentage.toFixed(2));
console.log("GST Amount:", this.gstAmount.toFixed(2));
}


onCustomerChange(event: any): void {
  const selectedVendorName = event.target.value;
  this.selectedcustomer = this.customer.find(vendor => vendor.name === selectedVendorName);

  // Debugging line
  console.log(this.selectedcustomer);

  if (this.selectedcustomer) {
    this.orderForm.patchValue({
      mobileNo: this.selectedcustomer.mobileNo,
      emailId:this.selectedcustomer.emailId
    });
  }
}


  addItem(){
    const dialogRef = this.dialog.originalOpen(AddProductDialogComponent, {
      width: '800px',
      data: {},
    });

    dialogRef.afterClosed().subscribe(() =>{
      this.loadProductList();

    });
  }


  // ✅ Function to open GST popup
  openGstPopup() {
    const dialogRef = this.dialog.originalOpen(AddGstComponent, {
      width: '800px',
      data: {} // Pass any required data here
    });

    // After closing the dialog, you can perform actions if needed
    dialogRef.afterClosed().subscribe(result => {
      console.log('GST Popup Closed');
    });
  }

  loadCustomerList() {
    this.customerService.getAllCustomer().subscribe((res) => {
      this.customer = res.data;

    });
  }

  searchCustomer(event: any) {
    this.customer = this.customer.filter((customer: { name: string; }) =>
      customer.name.toLowerCase().includes(event.target.value.toLowerCase())
    );
 }

 addCustomer(){
      const dialogRef = this.dialog.originalOpen(AddCustomerDialogComponent, {
        width: '800px',
        data: {},
      });

      dialogRef.afterClosed().subscribe(() =>{
        this.loadCustomerList();

      });
 }

 loadProductList() {
  const params = {
    businessId: this.businessId,
    itemTypeId: this.itemTypeId  // Or keep fixed (e.g., 3)
  };

  this.productService.getAllProduct(params).subscribe(
    (res: any) => {
      console.log('API Response:', res);

      if (res && res.data) {
        // Filter products where itemTypeId is 2 or 3
        this.list = res.data.filter((product: { itemTypeId: any }) =>
          Number(product.itemTypeId) === 2 || Number(product.itemTypeId) === 3
        );
        this.filteredItems = this.list;

        console.log('Filtered Products (itemTypeId = 2 or 3):', this.list);
      } else {
        console.log('No products found or empty data.');
      }
    },
    (error: any) => {
      console.error('Error fetching products:', error);
    }
  );
}


  searchItem(event: any) {
    this.filteredItems = this.list.filter((item: { itemName: string; }) =>
       item.itemName.toLowerCase().includes(event.target.value.toLowerCase())
    );
 }


  // get sections(): FormArray {
  //   return this.quotationForm.get('sections') as FormArray;
  // }
  // sections: { tableRows: number[] }[] = [{ tableRows: [1] }]; // Initially one section with one row

  // Getter for the items FormArray
  // get items(): FormArray {
  //   return this.orderForm.get('items') as FormArray;
  // }

   // Remove an item from the FormArray
  //  removeItem(index: number) {
  //   this.items.removeAt(index);
  // }



  // Method to increment the emailCount whenever the "Add Email" button is clicked
  addEmailField() {
    if (this.emailCount === 0) {
      this.emailCount = 1; // Add only one email field
    }
  }

  // Method to remove a specific email field
  removeEmailField(index: number) {
    if (this.emailCount > 0) {
      this.emailCount = 0; // Remove the email field
    }
  }

  // Method to increment the panCount whenever the "Add PAN" button is clicked
  addPanField() {
    if (this.panCount === 0) {
      this.panCount = 1; // Add only one PAN field
    }
  }

  // Method to remove a specific PAN field
  removePanField(index: number) {
    if (this.panCount > 0) {
      this.panCount = 0; // Remove the PAN field
    }
  }

  // Method to increment the emailCount1 whenever the "Add Email" button is clicked for the client
  addEmailField1() {
    if (this.emailCount1 === 0) {
      this.emailCount1 = 1; // Add only one email field for the client
    }
  }

  // Method to remove a specific email field for the client
  removeEmailField1(index: number) {
    if (this.emailCount1 > 0) {
      this.emailCount1 = 0; // Remove the email field for the client
    }
  }

  // Method to increment the panCount1 whenever the "Add PAN" button is clicked for the client
  addPanField1() {
    if (this.panCount1 === 0) {
      this.panCount1 = 1; // Add only one PAN field for the client
    }
  }

  // Method to remove a specific PAN field for the client
  removePanField1(index: number) {
    if (this.panCount1 > 0) {
      this.panCount1 = 0; // Remove the PAN field for the client
    }
  }

  // Method to increment the fieldCount whenever the "Add More Fields" button is clicked
  fieldCount: number = 0;
  addFieldSet() {
    this.fieldCount++;
  }

  // Method to remove a specific field set
  removeFieldSet(index: number) {
    this.fieldCount--;
  }

  showShippingDetails: boolean = false;

  // Toggle shipping details visibility
  toggleShippingDetails(event: any) {
    this.showShippingDetails = event.target.checked;
  }



  tableRows: number[] = [1]; // Initially one row


  saveData(): void {
    this.orderForm.markAllAsTouched();
    if (this.orderForm.valid) {
      this.orderForm.patchValue({
        totalItems: this.totalItems,
        totalPrice: this.totalPrice,
        total: this.total
      });

      // Check if productId exists to decide whether to update or add
      if (this.orderForm.value.orderId) {
        // Update existing product
        this.orderForm.value.businessId = parseInt(this.businessId as any, 10) || 0;
        this.orderService.updateOrder(this.orderForm.value).subscribe((res) => {
          if (res.status) {
            this.toastService.success('Ordert updated successfully');
            this.router.navigate(['/order/list-order']);
          } else {
            this.toastService.error('Order not updated');
          }
        });
      } else {
        // Add new product
        this.orderForm.value.businessId = parseInt(this.businessId as any, 10) || 0;
        this.orderService.addOrder(this.orderForm.value).subscribe((res) => {
          if (res.status) {
            this.toastService.success('Order added successfully');
            this.router.navigate(['/order/list-order']);

          } else {
            this.toastService.error('Order not added');
          }
        });
      }
    } else {
      console.log('Form is invalid');
    }
  }
}
