import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatOptionModule } from '@angular/material/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CustomerService } from '../customer.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-customer-dialog',
  imports: [ CommonModule,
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
  templateUrl: './add-customer-dialog.component.html',
  styleUrl: './add-customer-dialog.component.scss'
})
export class AddCustomerDialogComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AddCustomerDialogComponent>);
  private readonly customerService = inject(CustomerService);
  private readonly toastService = inject(ToastrService);
  private readonly router = inject(Router);
  private data = inject(MAT_DIALOG_DATA);
  customerForm: FormGroup;

  constructor() {
      this.customerForm = this.fb.group({
        name: [''],
        mobileNo: ['']
      });
  }

 onSubmit(): void {
  this.customerForm.markAllAsTouched();

  if (this.customerForm.valid) {
    const formData = new FormData();
    Object.keys(this.customerForm.value).forEach((key) => {
      if (this.customerForm.value[key] !== null) {
        formData.append(key, this.customerForm.value[key]);
      }
    });

    // Handle file upload (profilePic)
    const fileInput = document.getElementById('upload-profile') as HTMLInputElement;
    if (fileInput?.files?.length) {
      formData.append('profilePic', fileInput.files[0]);
    }

    this.customerService.addCustomer(formData).subscribe((res) => {
      if (res.status) {
        this.toastService.success('Customer added successfully');
        this.dialogRef.close();
      } else {
        this.toastService.error(res.message || 'Customer not added');
      }
    });
  }
}


  onClose(): void {
    this.dialogRef.close();
  }
}
