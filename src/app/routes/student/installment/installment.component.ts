import { CommonModule } from '@angular/common';
import { Component, inject, Inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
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
import { SumAmountPipe } from '@shared/pipes/sum-amount.pipe';
import { DatePipe } from '@angular/common';
import { StudentService } from '../student.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-installment',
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
    FormsModule,
    SumAmountPipe,
  ],
  templateUrl: './installment.component.html',
  styleUrl: './installment.component.scss',
})
export class InstallmentComponent {
  installments: number = 0;
  payments: any[] = [];
  private datePipe = new DatePipe('en-US');
  private studentService = inject(StudentService);
  private toastService = inject(ToastrService);

  constructor(
    public dialogRef: MatDialogRef<InstallmentComponent>,
    @Inject(MAT_DIALOG_DATA) public student: any
  ) {
    console.log('Student Data:', this.student);
  }

  calculateInstallments() {
    this.payments = [];
    const sumAmount = new SumAmountPipe();
    const amount = sumAmount.transform(this.student.fees) / this.installments;
    for (let i = 0; i < this.installments; i++) {
      this.payments.push({ admissionId: this.student.admissionId,studentId: this.student.studentId, label: `Installment ${i + 1}`, paidAmount: amount, dueDate: this.datePipe.transform(new Date(new Date().setMonth(new Date().getMonth() + i)), 'yyyy-MM-dd'), status: 'Installment' });
    }
  }

  close() {
    this.dialogRef.close();
  }
  submit() {
    this.studentService.addAllPayment(this.payments).subscribe((res: any) => {
      if (res.status) {
        this.toastService.success('Payment / Installment added successfully');
        this.dialogRef.close();
      }else{
        this.toastService.error('Payment / Installment not added');
      }
    })
  }
}
