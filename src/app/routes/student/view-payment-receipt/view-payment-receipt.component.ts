import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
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

@Component({
  selector: 'app-view-payment-receipt',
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

  ],
  templateUrl: './view-payment-receipt.component.html',
  styleUrl: './view-payment-receipt.component.scss'
})
export class ViewPaymentReceiptComponent {
 uploadUrl = 'http://localhost:8080/uploads/'; // Adjust this to match your server path

  constructor(
    public dialogRef: MatDialogRef<ViewPaymentReceiptComponent>,
    @Inject(MAT_DIALOG_DATA) public student: any
  ) {
    console.log('Student Data:', this.student);
  }

  getImageUrl(imagePath: string): string {
    if (!imagePath) {
      return '/images/heros/img1.jpeg'; // Default fallback image
    }
    return `${this.uploadUrl}${imagePath}`;
  }

  close() {
    this.dialogRef.close();
  }
}
