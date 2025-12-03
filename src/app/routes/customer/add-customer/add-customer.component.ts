import { CommonModule } from '@angular/common';
import { Component, ElementRef, Renderer2, AfterViewInit, inject, ViewChild, Inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { CropperComponent } from '@shared';
import { AddItemCategoryComponent } from 'app/routes/inventory/add-item-category/add-item-category.component';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomerService } from '../customer.service';
import { environment } from '@env/environment';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core/authentication/auth.service';
import { LoadingSpinnerComponent } from '@shared/loading-spinner/loading-spinner.component';


@Component({
  selector: 'app-add-customer',
  standalone: true,
  imports: [
        CommonModule,
        MatDialogModule,
        MatButtonModule,
        MatFormFieldModule,
        MatSelectModule,
        MatCardModule,
        MatOptionModule,
        MatIconModule,
        MatInputModule,
        MatDatepickerModule,
        MatNativeDateModule,
        ReactiveFormsModule,
        MatTooltipModule,
        MatCardModule,
        MtxDialogModule,
    LoadingSpinnerComponent
  ],
  templateUrl: './add-customer.component.html',
  styleUrls: ['./add-customer.component.scss']
})
export class AddCustomerComponent implements AfterViewInit {

  private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  profilePic: string | null = null;
  private readonly customerService= inject(CustomerService);
  private readonly businessContext = inject(BusinessContextService);

  customer: any = {};
  customerId: string | null = null;
  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  imageChangedEvent: Event | null = null;
  croppedImage = '';
  customerForm: FormGroup<any>;
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  @Inject(MAT_DIALOG_DATA) public data: any;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
    private readonly authService = inject(AuthService);
  
  public path: string = environment.uploadUrl;
  fullNameLabel: string = 'Full Name';
  codeLabel: string = 'Customer Code';
  uploadLabel: string = 'Upload Profile Picture';
   businessId: number = 0;
    businessSub!: Subscription;
  isUploading = false;
  isLoading = false;

ngOnInit(): void {
  this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
    this.customerForm.patchValue({ businessId: this.businessId });
  });
}


  constructor() {
        this.customerForm = this.fb.group({
          customerId: [this.customer.customerId],
          name: ['', [Validators.required]],
          customerCode: [''],
          websiteUrl: [''],
          contactPerson: [''],
          customerType: [''],
          gender: [''],
          mobileNo: [''],
          profilePic: [null],  // For Profile image
          alternateMobileNo: [''],
          dateOfBirth: [''],
          emailId: [''],
          businessId: [''],
        });

    const customer = history.state.customer;

      // Check if the staff is available in the state
      if (customer) {
        console.log('Editing staff with data:', customer);
        this.setExistingImage(this.path + customer.profilePic);

        this.customer = customer;  // Assign the passed staff data
        this.createForm(customer);  // Pass the staff to pre-fill the form
      } else {
        console.log('Creating a new staff');
        this.createForm();  // Empty form for creating a new staff
      }


    }
  ngAfterViewInit(): void {
    throw new Error('Method not implemented.');
  }

  createForm(customer: any = {}): void {
  this.customerForm = this.fb.group({
    customer_id: [customer.customer_id], // DO NOT send on create; it's auto
    customerType: [customer.customerType, [Validators.required]],
    name: [customer.name, [Validators.required]],
    customerCode: [customer.customerCode],
    gender: [customer.gender],
    // contactPerson: [customer.contactPerson], // not in DB – omit or keep (CI ignores)
    websiteUrl: [customer.websiteUrl],
    mobileNo: [customer.mobileNo, [Validators.pattern(/^\d{10}$/)]],
    profilePic: [null], // file control
    alternateMobileNo: [customer.alternateMobileNo],
    dateOfBirth: [customer.dateOfBirth], // 'YYYY-MM-DD'
    emailId: [customer.emailId],
    businessId: [customer.businessId]
  });
}

  onFileChange(event: any) {
  const file = event.target.files[0];

  if (file) {
    this.isUploading = true; // 🔄 Start loader
    const dialog = this.dialog.originalOpen(CropperComponent, {
      data: { event: event, cropRatio: 1 },
    });

    dialog.afterClosed().subscribe((result: any) => {
      if (result) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          const fileResult = e.target?.result as string;

          // ✅ Apply image preview
          const uploadBox = this.el.nativeElement.querySelector('.upload-box');
          this.renderer.setStyle(uploadBox, 'background-image', `url(${fileResult})`);

          this.profilePic = fileResult;
          this.isUploading = false; // ✅ Stop loader after successful image load
        };

        reader.readAsDataURL(result);
      } else {
        this.isUploading = false; // ❌ User closed dialog → stop loader
      }
    });
  }
}




  setExistingImage(imagePath: string) {
    if (imagePath) {
      setTimeout(() => {
        const uploadBox = this.el.nativeElement.querySelector('.upload-box');
        if (uploadBox) {
          this.renderer.setStyle(uploadBox, 'background-image', `url(${imagePath})`);
        }
      }, 0);
    }
  }
  openFileChooser() {
    this.fileInput.nativeElement.click();
  }





base64ToBlob(base64Data: string): Blob {
  const byteCharacters = atob(base64Data.split(',')[1]); // Decode the base64 string
  const byteArrays = [];

  for (let offset = 0; offset < byteCharacters.length; offset += 1024) {
    const slice = byteCharacters.slice(offset, offset + 1024);
    const byteNumbers = new Array(slice.length);

    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    byteArrays.push(byteArray);
  }

  return new Blob(byteArrays, { type: 'image/jpeg' }); // Return as a Blob object (or change MIME type as needed)
}




// updateCustomerLabels(event: any) {
//   const selectedType = event.value;

//   if (selectedType === 'organization') {
//     this.fullNameLabel = 'Organization Name';
//     this.codeLabel = 'Organization Code';
//     this.uploadLabel = 'Upload Logo';

//   } else {
//     this.fullNameLabel = 'Full Name';
//     this.codeLabel = 'Customer Code';
//     this.uploadLabel = 'Upload Profile Picture';

//   }
// }


updateCustomerLabels(event: any): void {
  const customerType = event.value;

  this.fullNameLabel = customerType === 'organization' ? 'Organization Name' : 'Full Name';
  this.codeLabel = customerType === 'organization' ? 'Organization Code' : 'Customer Code';
  this.uploadLabel = customerType === 'organization' ? 'Upload Organization Logo' : 'Upload Profile Picture';

  // Optional: Set validator for contactPerson if required
  if (customerType === 'organization') {
    this.customerForm.get('contactPerson')?.setValidators([]);
  } else {
    this.customerForm.get('contactPerson')?.clearValidators();
    this.customerForm.get('contactPerson')?.setValue('');
  }
  this.customerForm.get('contactPerson')?.updateValueAndValidity();
}

addCustomer(): void {
  this.customerForm.markAllAsTouched();

  if (this.customerForm.valid) {
    this.isLoading = true; // 🔄 Start loader

    const formData = new FormData();
    Object.keys(this.customerForm.value).forEach((key) => {
      if (this.customerForm.value[key] !== null) {
        formData.append(key, this.customerForm.value[key]);
      }
    });

    // Attach file if selected
    const fileInput = document.getElementById('upload-profile') as HTMLInputElement;
    if (fileInput?.files?.length) {
      formData.append('profilePic', fileInput.files[0]);
    }

    this.customerService.addCustomer(formData).subscribe({
      next: (res) => {
        this.isLoading = false; // ⏹ Stop loader
        if (res.status) {
          this.toastService.success('Customer added successfully');
          this.router.navigate(['/customer/customer-list']); // ✅ Navigate after success
        } else {
          this.toastService.error(res.message || 'Customer not added');
        }
      },
      error: () => {
        this.isLoading = false; // ⏹ Stop loader
        this.toastService.error('Something went wrong. Please try again.');
      },
    });
  } else {
    this.toastService.error('Please fill required fields');
  }
}





}
