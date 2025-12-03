import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, FormArray, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { AddGstComponent } from 'app/routes/quote/add-gst/add-gst.component';
import { QuoteService } from 'app/routes/quote/quote.service';
import { ToastrService } from 'ngx-toastr';
import { PoService } from '../po.service';
import { CustomerService } from 'app/routes/customer/customer.service';
import { BusinessService } from 'app/routes/business/business.service';
import { ProductService } from 'app/routes/product/product.service';
import { VendorService } from 'app/routes/vendor.service';
import { Router } from '@angular/router';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { AddCustomerDialogComponent } from 'app/routes/customer/add-customer-dialog/add-customer-dialog.component';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { AddVendorDialogComponent } from 'app/routes/vendor/add-vendor-dialog/add-vendor-dialog.component';
import { AddProductDialogComponent } from 'app/routes/product/add-product-dialog/add-product-dialog.component';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';

@Component({
  selector: 'app-add-po',
   imports: [FormsModule,ReactiveFormsModule, CommonModule, MatAutocompleteModule],
  templateUrl: './add-po.component.html',
  styleUrl: './add-po.component.scss'
})
export class AddPoComponent implements OnInit {
  poForm: FormGroup<any>;
  private fb = inject(FormBuilder);
  private readonly poService= inject(PoService);
  private readonly toastService = inject(ToastrService);
  private readonly customerService= inject(CustomerService);
  private readonly businessContext = inject(BusinessContextService);

  private readonly businessService= inject(BusinessService);
  private readonly productService= inject(ProductService);
  private readonly vendorService= inject(VendorService);
  private readonly router= inject(Router);
  private readonly dialog = inject(MtxDialog);
    private readonly authService = inject(AuthService);
  

  // Initialize counts to track the number of email and PAN fields added
  emailCount: number = 0;
  panCount: number = 0;
  emailCount1: number = 0;
  panCount1: number = 0;
  businesses:any[]=[];
  user:any[]=[];
  filteredItems: any[] = [];
  customer:any[]=[];
  list:any[]=[];
  Vendors:any[]=[];
  selectedBusiness: any = '';
  selectedVendor: any = '';
  po:any;
  businessId: number = 0;
  // businessSub!: Subscription;
   // Calculation properties
   totalItems: number = 0;
   totalPrice: number = 0;
   discount: number = 0;  // 10% discount
   taxPercentage: number = 0;  // Assuming tax is 0% for now
    subTotal: number = 0;
    taxAmount: number = 0;
    gstTax: number = 0;
    total: number = 0;
    totalPayableAmount: number=0;
    discountType:any;
    gstPercentage: any = '0';
    gstAmount: number = 0;
    itemTypeId: number = 3; 

  constructor() {


  }

 ngOnInit(): void {
  const po = history.state.po;

  // Fetch the logged-in user's businessId
  this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
    this.itemTypeId = 3;  // Default or dynamic based on logic

    console.log('Loaded businessId:', this.businessId);
    console.log('Loaded itemTypeId:', this.itemTypeId);

    // Now safely load products using businessId and itemTypeId
    this.loadProductList();
  });

  // Handle edit or new staff form
  if (po) {
    console.log('Editing staff with data:', po);
    this.po = po;
    this.createForm();  // Pre-fill form
  } else {
    console.log('Creating a new staff');
    this.createForm();  // Empty form
  }

  this.addNewSection();
  this.loadListBusiness();
  this.loadCustomerList();
  this.loadVendorsList();
}



  createForm(): void {
    if (this.po) {
      this.poForm = this.fb.group({
          poId:(this.po.poId),
          poCode:(this.po.poCode),
          poDate:(this.po.poDate),
          taxInvoiceNumber:(this.po.taxInvoiceNumber),
          businessNameFrom:(this.po.businessNameFrom),
          phoneFrom:(this.po.phoneFrom),
          addressFrom:(this.po.addressFrom),
          emailFrom:(this.po.emailFrom),
          PanFrom:(this.po.PanFrom),
          businessNameFor:(this.po.businessNameFor),
          phoneFor:(this.po.phoneFor),
          addressFor:(this.po.addressFor),
          emailFor:(this.po.emailFor),
          PanCardFor:(this.po.PanCardFor),
          items: this.fb.array([this.createItem()]), // Starts with one empty item
          totalItems:(this.po.totalItem),
          totalPrice:(this.po.totalPrice),
          total:(this.po.total),
          discount:(this.po.discount),
          gstTax:(this.po.gstTax),
          totalPayableAmount:(this.totalPayableAmount),
          discountType:(this.po.discountType),
          businessId:(this.po.businessId)
      });
      this.populateItems();
      this.removeItem(0)
    } else {

         this.poForm = this.fb.group({
          poCode: new FormControl('', Validators.required),
          poDate: new FormControl('', Validators.required),
          // vendor: new FormControl('', Validators.required),
          taxInvoiceNumber: new FormControl(''),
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
          totalItems: new FormControl(''),
          totalPrice: new FormControl(''),
          total: new FormControl(''),
          discount:new FormControl(''),
          gstTax:new FormControl(''),
          discountType:new FormControl(''),
          businessId:new FormControl('')
      });

    }
    this.poForm.valueChanges.subscribe(() => {
      this.calculatePricing();
      this.poForm.patchValue({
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
      return this.poForm.get('items') as FormArray;
    }



  populateItems(): void {
    if (this.po.items && this.po.items.length > 0) {
      this.po.items.forEach((itemData) => {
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

        (this.poForm.get('items') as FormArray).push(newItem);
      });
    }
    }


    getDetailsOfItem(item: any, index: number): void {

      const itemObj = this.filteredItems.find((obj: { itemName: any; }) => obj.itemName === item.itemName);
      let items = this.poForm.get('items') as FormArray;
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
      const items = this.poForm.get('items') as FormArray;
      items.push(this.createItem());
    }

    // Remove an item from the FormArray
    removeItem(index: number): void {
      const items = this.poForm.get('items') as FormArray;
      items.removeAt(index);
    }




calculateAmount(index: number): void {
  const items = this.poForm.get('items') as FormArray;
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
  const items = this.poForm.get('items') as FormArray;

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


  sections: { tableRows: number[] }[] = [{ tableRows: [1] }];  // Initially one section with one row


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
  duplicateRow(sectionIndex: number) {
    this.sections[sectionIndex].tableRows.push(this.sections[sectionIndex].tableRows.length + 1);
  }

  // // Function to remove a specific row within a section
  removeRow(sectionIndex: number, rowIndex: number) {
    this.sections[sectionIndex].tableRows.splice(rowIndex, 1);

    // Remove only the section that has no items left
    if (this.sections[sectionIndex].tableRows.length === 0) {
      this.sections.splice(sectionIndex, 1);
    }
  }

  addNewSection() {
    this.sections.push({ tableRows: [1] }); // Start with one row
  }



    // Get value of form
  get formValue() {
    return this.poForm.value;
  }


loadProductList() {
  const params = {
    businessId: this.businessId,
    itemTypeId: this.itemTypeId
  };

  this.productService.getAllProduct(params).subscribe(
    (res: any) => {
      console.log('API Response:', res);

      if (res && res.data) {
        this.list = res.data.filter((product: { itemTypeId: any }) =>
          Number(product.itemTypeId) === 2 || Number(product.itemTypeId) === 3
        );
        this.filteredItems = this.list;
        console.log('Filtered Products:', this.list);
      } else {
        console.log('No products found.');
      }
    },
    (error: any) => {
      console.error('Backend Error:', error.error);
    }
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

  loadVendorsList() {
    this.vendorService.getAllVendor().subscribe((res: any) => {
      this.Vendors = res.data;
    });
  }



  onBusinessChange(event: any): void {
    const selectedBusinessId = event.target.value;

    // Find the selected business from the list
    this.selectedBusiness = this.businesses.find(business => business.businessId === selectedBusinessId) || null;
  }

  searchItem(event: any) {
    this.filteredItems = this.list.filter((item: { itemName: string; }) =>
       item.itemName.toLowerCase().includes(event.target.value.toLowerCase())
    );
 }


 searchVendor(event: any) {
  this.customer = this.customer.filter((customer: { name: string; }) =>
    customer.name.toLowerCase().includes(event.target.value.toLowerCase())
  );
}

addVendor(){
      const dialogRef = this.dialog.originalOpen(AddVendorDialogComponent, {
        width: '800px',
        data: {},
      });

      dialogRef.afterClosed().subscribe(() =>{
        this.loadVendorsList();

      });
 }


onVendorChange(event: any): void {
  const selectedVendorName = event.target.value;
  this.selectedVendor = this.Vendors.find(vendor => vendor.name === selectedVendorName);

  // Debugging line
  console.log(this.selectedVendor);

  if (this.selectedVendor) {
    this.poForm.patchValue({
      phoneFor: this.selectedVendor.mobileNo,
      // addressFor: this.selectedVendor.address,
      emailFor: this.selectedVendor.emailId,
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


  saveData(): void {
    this.poForm.markAllAsTouched();
    if (this.poForm.valid) {
      // Check if productId exists to decide whether to update or add
      if (this.poForm.value.poId) {
        this.poForm.patchValue({
          totalItems: this.totalItems,
          totalPrice: this.totalPrice,
          total: this.total,
          totalPayableAmount:this.totalPayableAmount

        });
        // Update existing product
        this.poForm.value.businessId = parseInt(this.businessId as any, 10) || 0;
        this.poService.updatePo(this.poForm.value).subscribe((res) => {
          if (res.status) {
            this.toastService.success('Purchase Order updated successfully');
            this.router.navigate(['/po/list-po']);
          } else {
            this.toastService.error('Purchase Order not updated');
          }
        });
      } else {
        // Add new product
        this.poForm.value.businessId = parseInt(this.businessId as any, 10) || 0;
        this.poService.addPo(this.poForm.value).subscribe((res) => {
          if (res.status) {
            this.toastService.success('Purchase Order successfully');
            this.router.navigate(['/po/list-po']);

          } else {
            this.toastService.error('Purchase not added');
          }
        });
      }
    } else {
      console.log('Form is invalid');
    }
  }
}
