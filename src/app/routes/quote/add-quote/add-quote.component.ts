import { Component, inject, NgZone, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms'; // Import FormsModule
import { CommonModule } from '@angular/common'; // Import CommonModule for ngClass
import { MatDialog } from '@angular/material/dialog';
import { AddGstComponent } from '../add-gst/add-gst.component';
import { QuoteService } from '../quote.service';
import { ToastrService } from 'ngx-toastr';
import { ProductService } from 'app/routes/product/product.service';
import { UserService } from 'app/routes/user/user.service';
import { CustomerService } from 'app/routes/customer/customer.service';
import { BusinessService } from 'app/routes/business/business.service';
import { Router } from '@angular/router';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { AddCustomerDialogComponent } from 'app/routes/customer/add-customer-dialog/add-customer-dialog.component';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { AddProductDialogComponent } from 'app/routes/product/add-product-dialog/add-product-dialog.component';
import { Subscription } from 'rxjs';
import { BusinessContextService } from 'app/routes/business-context.service';

@Component({
  selector: 'app-add-quote',
  standalone: true,
  templateUrl: './add-quote.component.html',
  styleUrls: ['./add-quote.component.scss'],
  imports: [FormsModule, CommonModule,ReactiveFormsModule, MatAutocompleteModule,
      MatFormFieldModule]
})
export class AddQuoteComponent implements OnInit  {

  quotationForm:FormGroup<any>;

  list:any[]=[];
  filteredItems: any[] = [];
  businesses:any[]=[];
  user:any[]=[];
  customer:any[]=[];
  quotes:any[]=[];
  serviceList:any[]=[];
  selectedBusiness: any = '';
  selectedCustomer:any=' ';
  quote:any;
  private fb = inject(FormBuilder);
  private readonly quoteService= inject(QuoteService);
  private readonly toastService = inject(ToastrService);
  private readonly productService= inject(ProductService);
  private readonly userService= inject(UserService);
  private readonly customerService= inject(CustomerService);
  private readonly businessService= inject(BusinessService);
  private readonly businessContext = inject(BusinessContextService);

  private readonly router=inject(Router);
  private dialog = inject(MtxDialog);


  // Initialize counts to track the number of email and PAN fields added
  emailCount: number = 0;
  panCount: number = 0;

  emailCount1: number = 0;
  panCount1: number = 0;

  businessId: number = 0;
  businessSub!: Subscription;


   // Calculation properties
   totalItems: number = 0;
   totalPrice: number = 0;
   discount: number = 0;  // 10% discount
   taxPercentage: number = 0;  // Assuming tax is 0% for now
    subTotal: number = 0;
    taxAmount: number = 0;
    total: number = 0;
    itemTypeName: string = ''; // Store the name of the itemTypeId
    selectedcustomer: any= '';
    totalDiscount: number;
    priceAfterDiscount: number;
    totalGST: number;
    totalPayableAmount: number=0;
    discountType:any;
    gstTax: number = 0;
    gstPercentage: any = '0';
    gstAmount: number = 0;
;

  constructor(private zone: NgZone) {
    const quote = history.state.quote;

      // Check if the staff is available in the state
    if (quote) {
      console.log('Editing staff with data:', quote);
      this.quote = quote;  // Assign the passed staff data
      this.createForm();  // Pass the staff to pre-fill the form
    } else {
      console.log('Creating a new staff');
      this.createForm();  // Empty form for creating a new staff
    }
    this.loadProductList();
    this.loadListBusiness()
    this.loadCustomerList();
    this.createForm();

  }


  ngOnInit(): void {
   this.calculatePricing();
  }






  createForm(): void {
    if (this.quote) {
      this.quotationForm = this.fb.group({
      quoteId:(this.quote.quoteId),
      quoteNo: ('R1'),
      quoteDate: (this.quote.quoteDate),
      validDate: (this.quote.validDate),
      businessNameFrom: (this.quote.businessNameFrom),
      phoneFrom: (this.quote.phoneFrom),
      addressFrom: (this.quote.addressFrom),
      emailFrom:(this.quote.emailFrom),
      PanFrom:(this.quote.PanFrom),
      businessNameFor:(this.quote.businessNameFor),
      phoneFor: (this.quote.phoneFor),
      addressFor: (this.quote.addressFor),
      emailFor:(this.quote.emailFor),
      PanCardFor:(this.quote.PanCardFor),
      items: this.fb.array([this.createItem()]), // Starts with one empty item
      totalItem:(this.quote.totalItem),
      totalPrice:(this.quote.finalAmount),
      total:(this.quote.total),
      discount:(this.quote.discount),
      gstTax:(this.quote.gstTax),
      businessId:(this.quote.businessId),
      totalPayableAmount:(this.totalPayableAmount),
      discountType:(this.quote.discountType)
      });
      this.populateItems(); // Populate items on form initialization
      this.removeItem(0);


    } else {
         this.quotationForm = this.fb.group({
            //quoteNo: new FormControl('', Validators.required),
            quoteNo: new FormControl({ value: 'R0', disabled: true }, Validators.required),
            quoteDate: new FormControl('', Validators.required),
            validDate: new FormControl('', Validators.required),
            businessNameFrom: new FormControl(''),
            phoneFrom: new FormControl(''),
            addressFrom: new FormControl(''),
            emailFrom:new FormControl(''),
            PanFrom:new FormControl(''),
            businessNameFor:new FormControl(''),
            phoneFor: new FormControl(''),
            addressFor: new FormControl(''),
            emailFor:new FormControl(''),
            PanCardFor:new FormControl(''),
            items: this.fb.array([this.createItem()]), // Starts with one empty item
            totalItem: new FormControl(0),
            totalPrice: new FormControl(0),
            total: new FormControl(''),
            discount:new FormControl(0),
            gstTax:new FormControl(0),
            discountType:new FormControl(''),
            businessId:new FormControl('')
      });
    }
    this.quotationForm.valueChanges.subscribe(() => {
     // this.calculatePricing();
      this.quotationForm.patchValue({
      totalItem: this.totalItems ,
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

  // Call this method to populate items
  populateItems(): void {
    if (this.quote.items && this.quote.items.length > 0) {
      this.quote.items.forEach((itemData) => {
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

        (this.quotationForm.get('items') as FormArray).push(newItem);
      });
    }
  }
  // Helper method to create a new item form group
  createItem(itemId?: number, itemCode?: string, itemName?: string, unitName?: string, unitSize?:string, quantity?: number, rate?: number, amount?: number,discount?:number,gstTax?:number,discountType?:string): FormGroup {
    return this.fb.group({
      itemId: [itemId],
      itemCode: [itemCode],
      itemName: [itemName],
      unitName: [unitName],
      unitSize:[unitSize],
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
    return this.quotationForm?.get('items') as FormArray;
  }

  getDetailsOfItem(item: any, index: number): void {

    const itemObj = this.filteredItems.find((obj: { itemName: any; }) => obj.itemName === item.itemName);
    let items = this.quotationForm.get('items') as FormArray;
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
    const items = this.quotationForm.get('items') as FormArray;
    items.push(this.createItem(0, '', '', '','', 0, 0, 0));
  }

  // Remove an item from the FormArray
  removeItem(index: number): void {
    const items = this.quotationForm.get('items') as FormArray;
    items.removeAt(index);
  }



calculateAmount(index: number): void {
const items = this.quotationForm.get('items') as FormArray;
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
const items = this.quotationForm.get('items') as FormArray;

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





  loadProductList() {
     let params={
    businessId:this.businessId,
    itemTypeId: 2
  }
    this.productService.getAllProduct(params).subscribe(
      (res: any) => {
        console.log('API Response:', res);  // Log the entire API response

        if (res && res.data) {
          // Filter products where itemTypeId is 2 or 3
          this.list = res.data.filter((product: { itemTypeId: any; }) =>
            Number(product.itemTypeId) === 2 || Number(product.itemTypeId) === 3
          );
          this.filteredItems = this.list;

          console.log('Filtered Products (itemTypeId = 2 or 3):', this.list);  // Log the filtered products
        } else {
          console.log('No products found or empty data.');
        }
      },
      (error: any) => {
        console.error('Error fetching products:', error);
      }
    );
  }
  onQuoteChange(event: any): void {
    const selectedCustomerName = event.target.value;
    this.selectedcustomer = this.customer.find(customer => customer.name === selectedCustomerName);

    // Debugging line
    console.log(this.selectedcustomer);

    if (this.selectedcustomer) {
      this.quotationForm.patchValue({
        phoneFor: this.selectedcustomer.mobileNo,
        // emailId:this.selectedcustomer.emailId
      });
    }
  }

  searchItem(event: any) {
     this.filteredItems = this.list.filter((item: { itemName: string; }) =>
        item.itemName.toLowerCase().includes(event.target.value.toLowerCase())
     );
  }

  searchCustomer(event: any) {
    this.customer = this.customer.filter((customer: { name: string; }) =>
      customer.name.toLowerCase().includes(event.target.value.toLowerCase())
    );
 }

  loadCustomerList() {
    this.customerService.getAllCustomer().subscribe((res) => {
      this.customer = res.data;
    });
  }

  loadListBusiness() {
    this.businessService.getAllBusinessByUser().subscribe((res: any) => {
      this.businesses = res.data;
    });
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

    addItem(){
      const dialogRef = this.dialog.originalOpen(AddProductDialogComponent, {
        width: '800px',
        data: {},
      });

      dialogRef.afterClosed().subscribe(() =>{
        this.loadProductList();

      });
    }







onBusinessChange(event: any): void {
  const selectedBusinessId = event.target.value;

  // Find the selected business from the list
  this.selectedBusiness = this.businesses.find(business => business.businessId === selectedBusinessId) || null;
}

// onCustomerSelect(event: any) {
//   const selectedCustomerId = event.target.value;
//   this.selectedCustomer = this.customer.find(business => business.customerId === selectedCustomerId) || null;
// }

// onCustomerSelect(event: any): void {
//   const selectedBusinessName = event.target.value;
//   this.selectedCustomer = this.customer.find(customer => customer.name === selectedBusinessName);

//   // Debugging line
//   console.log(this.selectedCustomer);

//   if (this.selectedCustomer) {
//     this.quotationForm.patchValue({
//       phoneFor: this.selectedCustomer.mobileNo,
//       addressFor: this.selectedCustomer.address,
//       emailFor: this.selectedCustomer.emailId,
//       PanCardFor: this.selectedCustomer.PanCard
//     });
//   }
// }


onCustomerSelect(event: any): void {
  const selectedBusinessName = event.option.value; // ✅ correct way
  this.selectedCustomer = this.customer.find(c => c.name === selectedBusinessName);

  if (this.selectedCustomer) {
    this.quotationForm.patchValue({
      businessNameFor: this.selectedCustomer.name,
      phoneFor: this.selectedCustomer.mobileNo,
      addressFor: this.selectedCustomer.address,
      emailFor: this.selectedCustomer.emailId,
      PanCardFor: this.selectedCustomer.PanCard
    });
  }

  console.log('Selected Customer:', this.selectedCustomer);
}



    // Get value of form
  get formValue() {
    return this.quotationForm.value;
  }

  saveData(): void {
  // Mark all fields as touched
  this.quotationForm.markAllAsTouched();

  if (this.quotationForm.valid) {
    // Update totals
    this.quotationForm.patchValue({
      totalItem: this.totalItems,
      totalPrice: this.totalPrice,
      total: this.total
    });

    // Get all form values including disabled fields
    const payload = this.quotationForm.getRawValue();
    payload.businessId = this.businessId; // Add businessId

    if (payload.quoteId) {
      // Update existing quote
      this.quoteService.updateQuote(payload).subscribe((res) => {
        if (res.status) {
          this.toastService.success('Quotation updated successfully');
          this.router.navigate(['/quote/quote-list']);
        } else {
          this.toastService.error('Quotation not updated');
        }
      });
    } else {
      // Add new quote
      this.quoteService.addQuote(payload).subscribe((res) => {
        if (res.status) {
          this.toastService.success('Quotation added successfully');
          this.router.navigate(['/quote/quote-list']);
        } else {
          this.toastService.error('Quotation not added');
        }
      });
    }
  } else {
    console.log('Form is invalid');
  }
}


}

