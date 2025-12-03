import { CommonModule } from '@angular/common';
import { Component, Inject, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Router } from '@angular/router';

@Component({
  selector: 'app-donation-receipt',
  imports: [CommonModule],
  templateUrl: './donation-receipt.component.html',
  styleUrl: './donation-receipt.component.scss'
})
export class DonationReceiptComponent implements OnInit {
  donationData:any;
  receiptData :any;
  // eslint-disable-next-line @typescript-eslint/no-inferrable-types
  receiptNo: string = '';

  constructor(private router: Router, @Inject(MAT_DIALOG_DATA) public data: any) {
    const navigation = window.history.state;
    if (navigation && navigation.receiptData) {
    this.receiptData = navigation.receiptData;
    console.log('Received data:', this.receiptData);
    } else {
    console.log('No data passed');
    }
    this.donationData = data;  // Assign data passed to the component
    console.log('Received data in DonationReceiptComponent:', this.donationData);  // Log the received data
  }

  ngOnInit() {
    if (this.donationData) {
      console.log('Donation ID:', this.donationData.donationId);  // Ensure donationId is available
    }
  }


print(): void {
  const printContents = document.getElementById('print-section')?.innerHTML;
  const popupWin = window.open('', '_blank', 'top=0,left=0,height=100%,width=auto');

  // Check if popup was blocked
  if (!popupWin) {
      console.error('Popup was blocked. Please allow popups.');
      return;
  }

  popupWin.document.open();
  popupWin.document.write(`
      <html>
          <head>
              <title>Print Receipt</title>
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <style>
              @media print {
                  body {
                      width: 100%;
                      margin: 0;
                      padding: 10px;
                  }
                  .receipt-container {
                      max-width: 100%;
                      display: flex;
                      flex-direction: column;
                      align-items: center;
                  }
                  .col-sm-12 {
                      width: 100%;
                  }
                  .col-sm-11, .col-sm-10, .col-sm-9, .col-sm-8, .col-sm-7 {
                      width: 100%;
                  }
                  .col-sm-6, .col-sm-5, .col-sm-4 {
                      width: 100%;
                  }
                  .col-sm-3, .col-sm-2, .col-sm-1 {
                      width: 100%;
                  }
                  .pull-right {
                      float: right;
                  }
                  /* Ensure text alignment is appropriate */
                  .text-center {
                      text-align: center;
                  }
                  .text-end {
                      text-align: right;
                  }
              }
              </style>
          </head>
          <body onload="window.print(); window.close();">
              ${printContents}
          </body>
      </html>`
  );

  popupWin.document.close();
}



}
