import { CommonModule } from '@angular/common';
import { Component, inject, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { StudentService } from '../student.service';
import { AuthService } from '@core';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [FormsModule, CommonModule], // ✅ Import CurrencyPipe here
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.scss']
})
export class PaymentComponent {
  selectedPaymentMethod: string = 'cash';
  transactionId: string = '';
  currentDate: string = new Date().toLocaleDateString();
  receiptGenerated: boolean = false;
  private readonly studentService = inject(StudentService);
  private readonly authService = inject(AuthService);

  constructor(
    public dialogRef: MatDialogRef<PaymentComponent>,
    @Inject(MAT_DIALOG_DATA) public payment: any
  ) {}

  submitPayment() {
    console.log(this.payment);
    this.payment.paymentDate = new Date().toISOString();
    this.payment.status = 'paid';
    this.authService.user().subscribe((user) => {
      if(user){
         this.payment.businessId = user.businessId;
      }
    });
    // Send payment data to backend
    this.studentService.addPayment(this.payment).subscribe(
      (res) => {
        console.log('Payment recorded successfully:', res);

        const receiptWindow = window.open('', '_blank', 'width=600,height=700,scrollbars=no');

        if (receiptWindow) {
          receiptWindow.document.write(`
            <html>
            <head>
              <title>Payment Receipt</title>
              <style>
                body { font-family: Arial, sans-serif; padding: 20px; margin: 0; overflow: hidden; }
                .receipt-container { border: 1px solid #ccc; padding: 20px; width: 100%; position: relative; box-sizing: border-box; }
                .receipt-header { text-align: center; font-size: 20px; font-weight: bold; }
                .receipt-content { margin-top: 20px; }
                .receipt-content p { margin: 5px 0; }
                .date-top-right { position: absolute; top: 10px; right: 20px; font-size: 14px; font-weight: bold; }
                .print-btn { margin-top: 20px; text-align: center; }

                @media print {
                  .print-btn { display: none; }
                }
              </style>
            </head>
            <body>
              <div class="receipt-container">
                <div class="date-top-right">Date: ${new Date().toLocaleDateString()}</div>
                <div class="receipt-header">Payment Receipt</div>
                <div class="receipt-content">
                  <p><strong>Student Name:</strong> ${this.payment.firstName} ${this.payment.middleName} ${this.payment.lastName}</p>
                  <p><strong>Total Amount:</strong> ₹${this.payment.totalFee || 0}</p>
                  <p><strong>Paid Amount:</strong> ₹${this.payment.paidAmount || 0}</p>
                  <p><strong>Due Date:</strong> ${this.payment.dueDate || 'N/A'}</p>
                  <p><strong>Payment Method:</strong> ${this.payment.paymentMode}</p>
                  ${this.payment.paymentMode === 'online' ? `<p><strong>Transaction ID:</strong> ${this.payment.transactionNo}</p>` : ''}
                </div>
                <div class="print-btn">
                  <button onclick="window.print()">Print Receipt</button>
                </div>
              </div>
            </body>
            </html>
          `);

          receiptWindow.document.close();
          this.dialogRef.close(this.payment);
        } else {
          alert("Popup blocked! Please allow popups for this site.");
          this.dialogRef.close(this.payment);
        }
      },
      (error) => {
        console.error('Error recording payment:', error);
        alert('There was an error submitting the payment. Please try again.');
      }
    );
  }



  printReceipt() {
    window.print();
  }

  close() {
    this.dialogRef.close();
  }
}
