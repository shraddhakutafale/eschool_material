import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { ProductService } from '../product.service';

@Component({
  selector: 'app-add-price',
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
  templateUrl: './add-price.component.html',
  styleUrl: './add-price.component.scss'
})
export class AddPriceComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AddPriceComponent>);
  private readonly productService = inject(ProductService);
  private readonly toastService = inject(ToastrService);
  private data = inject(MAT_DIALOG_DATA);
  priceForm: FormGroup;

  constructor() {
    if (this.data) {
      this.priceForm = this.fb.group({
        priceId: [this.data.priceId],
        amount: [this.data.amount, [Validators.required, Validators.min(1)]],
        currency: [this.data.currency, Validators.required]
      });
    } else {
      this.priceForm = this.fb.group({
        amount: ['', [Validators.required, Validators.min(1)]],
        currency: ['', Validators.required]
      });
    }
  }

  onSubmit(): void {
    console.log('Form Data:', this.priceForm.getRawValue());
    this.priceForm.markAllAsTouched();
    if (this.priceForm.valid) {
      if (!this.priceForm.value.priceId) {
        this.productService.addPrice(this.priceForm.value).subscribe((res: { status: any; }) => {
          if (res.status) {
            this.toastService.success('Price added successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Price not added');
          }
        });
      } else {
        this.productService.updatePrice(this.priceForm.value).subscribe((res: { status: any; }) => {
          if (res.status) {
            this.toastService.success('Price updated successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Price not updated');
          }
        });
      }
    } else {
      console.log('Form is invalid');
    }
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
