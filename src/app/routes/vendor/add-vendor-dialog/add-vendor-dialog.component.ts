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
import { Router } from '@angular/router';
import { VendorService } from 'app/routes/vendor.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-vendor-dialog',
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
          ReactiveFormsModule,
          MatTooltipModule,
          MatCardModule,
  ],
  templateUrl: './add-vendor-dialog.component.html',
  styleUrl: './add-vendor-dialog.component.scss'
})
export class AddVendorDialogComponent {
private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AddVendorDialogComponent>);
  private readonly vendorService = inject(VendorService);
  private readonly toastService = inject(ToastrService);
  private readonly router = inject(Router);
  private data = inject(MAT_DIALOG_DATA);
  vendorForm: FormGroup;

  constructor() {
      this.vendorForm = this.fb.group({
        name: [''],
        mobileNo: ['']
      });
  }

  onSubmit(): void {
    this.vendorForm.markAllAsTouched();  
    if (this.vendorForm.valid) {
      const formData = new FormData();
      formData.append('name', this.vendorForm.value.name);
      formData.append('mobileNo', this.vendorForm.value.mobileNo);
      this.vendorService.addVendor(formData).subscribe((res) => {
        if (res.status) {
          this.toastService.success('Customer added successfully');
           this.dialogRef.close();  
        } else {
          this.toastService.error('Customer not added');
        }
      });
    } else {
      console.log('Form is invalid');
      // Optionally show a toast or validation message if the form is invalid
    }
  }
  


  onClose(): void {
    this.dialogRef.close();
  }
}
