import { CommonModule, formatDate } from '@angular/common';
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
import { DonationService } from '../donation.service';

@Component({
  selector: 'app-add-donation',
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
  ],
  templateUrl: './add-donation.component.html',
  styleUrls: ['./add-donation.component.scss']
})
export class AddDonationComponent implements AfterViewInit {

  private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  donationImages: any[] = [];
  coverImage: string | null = null;
  private readonly donationService= inject(DonationService);
  donation: any;
  itemId: string | null = null;
  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  imageChangedEvent: Event | null = null;
  croppedImage = '';
  donationForm: FormGroup<any>;
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  @Inject(MAT_DIALOG_DATA) public data: any;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  amountInWords: string = '';


  constructor() {

    this.donationForm = this.fb.group({
      donationId: [''],
      name: ['', Validators.required],
      aadharCard: [''],
      panNo: [''],
      email: [''],
      mobileNo: ['', Validators.required],
      address: [''],
      financialYear: ['', Validators.required],
      amount: ['', Validators.required],
      amountInWords: [''],
      transactionNo: ['', Validators.required],
      paymentMode: ['', Validators.required],
      transactionDate: ['', Validators.required],
      receiptNo:[''],
      razorpayNo: ['', Validators.required],
    });

    const donation = history.state.donation;

      // Check if the staff is available in the state
      if (donation) {
        console.log('Editing staff with data:', donation);
        this.donation = donation;  // Assign the passed staff data
        this.createForm();  // Pass the staff to pre-fill the form
      } else {
        console.log('Creating a new staff');
        this.createForm();  // Empty form for creating a new staff
      }
      // this.donationForm.get('amount')?.valueChanges.subscribe(value => {
      //   this.donationForm.patchValue({ amountInWords: this.convertToWords(value) }, { emitEvent: false });
      // });
    }


    // Method to convert the number into words
  convertNumberToWords(value: any): void {
    const num = parseFloat(value);
    if (!isNaN(num) && num > 0) {
      this.amountInWords = this.numberToWords(num);
    } else {
      this.amountInWords = undefined;
    }
  }

  // Custom function to convert number to words
  numberToWords(num: number): string {
    if (num === 0) return 'Zero';

    const belowTwenty = [
      'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
      'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
    ];

    const tens = [
      '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
    ];

    const thousands = [
      '', 'Thousand', 'Million', 'Billion', 'Trillion'
    ];

    function helper(n: number): string {
      if (n === 0) return '';
      else if (n < 20) return belowTwenty[n - 1] + ' ';
      else if (n < 100) return tens[Math.floor(n / 10)] + ' ' + helper(n % 10);
      else return belowTwenty[Math.floor(n / 100) - 1] + ' Hundred ' + helper(n % 100);
    }

    let result = '';
    let i = 0;
    while (num > 0) {
      if (num % 1000 !== 0) {
        result = helper(num % 1000) + thousands[i] + ' ' + result;
      }
      num = Math.floor(num / 1000);
      i++;
    }

    return result.trim();
  }

    //  // Function to Convert Number to Words
    //  convertToWords(amount: any): string {
    //   if (!amount) return '';
    //   const words = new Intl.NumberFormat('en-IN', { style: 'decimal' }).format(amount);
    //   return this.numberToWords(amount);
    // }

    // // Simple Number to Words Conversion (Basic Logic)
    // numberToWords(num: number): string {
    //   const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    //   const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    //   if (num < 20) return a[num];
    //   if (num < 100) return `${b[Math.floor(num / 10)]} ${a[num % 10]}`.trim();
    //   if (num < 1000) return `${a[Math.floor(num / 100)]} Hundred ${this.numberToWords(num % 100)}`.trim();

    //   return num.toString(); // Default case (Can be extended for larger numbers)
    // }

    createForm(): void {
      if (this.donation) {
      this.donationForm = this.fb.group({
        donationId: [this.donation.donationId],
        name: [this.donation.name, Validators.required],
        aadharCard: [this.donation.aadharCard],
        panNo: [this.donation.panNo],
        email: [this.donation.email],
        mobileNo: [this.donation.mobileNo, Validators.required],
        address: [this.donation.address],
        financialYear: [this.donation.financialYear, Validators.required],
        amount: [this.donation.amount, Validators.required],
        amountInWords: [this.donation.amountInWords],
        transactionNo: [this.donation.transactionNo, Validators.required],
        paymentMode: [this.donation.paymentMode, Validators.required],
        transactionDate: [this.donation.transactionDate, Validators.required],
        receiptNo:[this.donation.receiptNo],
        razorpayNo: [this.donation.razorpayNo, Validators.required],
      });
   }else {
     this.donationForm = this.fb.group({
        donationId: [''],
        name: ['', Validators.required],
        aadharCard: [''],
        panNo: [''],
        email: [''],
        mobileNo: ['', Validators.required],
        address: [''],
        financialYear: ['', Validators.required],
        amount: ['', Validators.required],
        amountInWords: [''],
        transactionNo: ['', Validators.required],
        paymentMode: ['', Validators.required],
        transactionDate: ['', Validators.required],
        receiptNo:[''],
        razorpayNo: ['', Validators.required],
      });

   }

    }


    handlePaymentSuccess(response: any): void {
      this.donationForm.patchValue({
        razorpayNo: response.razorpay_payment_id,
        status: response.razorpay_payment_id ? 'success' : 'failure',
        paymentMode: 'razorpay',
        transactionDate: formatDate(new Date(), 'yyyy-MM-dd HH:mm:ss', 'en-US'),
        transactionNo:
          formatDate(new Date(), 'yyyyMMddHHmm', 'en-US') +
          '_' +
          Math.floor(Math.random() * 1000 + 1),
      });
    }

    convertAmountToWords(amount: number): string {
      const ones = [
        '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
        'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen',
        'Eighteen', 'Nineteen'
      ];
      const tens = [
        '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
      ];

      if (amount === 0) return 'Zero';

      function numToWords(n: number): string {
        if (n < 20) return ones[n];
        if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
        if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + numToWords(n % 100) : '');
        if (n < 100000) return numToWords(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + numToWords(n % 1000) : '');
        if (n < 10000000) return numToWords(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 ? ' ' + numToWords(n % 100000) : '');
        return numToWords(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 ? ' ' + numToWords(n % 10000000) : '');
      }

      return numToWords(amount) + ' Rupees Only';
    }


  ngAfterViewInit(): void {
    const buttons = this.el.nativeElement.querySelectorAll('.size-btn');

    buttons.forEach((button: HTMLElement) => {
      this.renderer.listen(button, 'click', () => {
        // Remove 'active' class from all buttons
        buttons.forEach((btn: HTMLElement) => this.renderer.removeClass(btn, 'active'));

        // Add 'active' class to the clicked button
        this.renderer.addClass(button, 'active');
      });
    });
  }

  onFileChange(event: any) {
    const file = event.target.files[0];

    if (file) {
      const dialog = this.dialog.originalOpen(CropperComponent, {
        data: event,
      });
      dialog.afterClosed().subscribe((result:any) => {
        if (result) {
          console.log(result);
          const reader = new FileReader();
          reader.onload = (e: any) => {
            // Create Object URL
            const result = e.target?.result as string;
            console.log('FileReader Result:', result);

            const uploadBox = this.el.nativeElement.querySelector('.upload-box');
            this.renderer.setStyle(uploadBox, 'background-image', `url(${result})`);
            this.coverImage =result;

          };

          reader.readAsDataURL(result);
        }
      });

    }
  }

  openFileChooser() {
    this.fileInput.nativeElement.click();
  }



  onFileSelected(event: any) {
    const input = event.target as HTMLInputElement;
    // const file = event.target.files[0];
    if (input.files && input.files.length > 0) {
          const file = input.files[0];
    if (file) {
      const dialog = this.dialog.originalOpen(CropperComponent, {
        data: event,
      });
      dialog.afterClosed().subscribe((result:any) => {
        if (result) {
          console.log(result);
          const reader = new FileReader();
          reader.onload = (e: any) => {
            // Create Object URL
            const result = e.target?.result as string;
            this.donationImages.push(result);  // Add the selected image to the array



          };

          reader.readAsDataURL(result);
        }
      });

    }
  }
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



  addDonation(): void {
    this.donationForm.markAllAsTouched();
    if (this.donationForm.valid) {
      console.log(this.donationForm.value)
      // Check if serviceId exists to decide whether to update or add
      if (this.donationForm.value.donationId) {
        // Update existing service
        this.donationService.updatedonation(this.donationForm.value).subscribe((res) => {
          if (res.status) {
            this.toastService.success('donation updated successfully');
            this.router.navigate(['/donation/donation-list']); // Redirect after success
          } else {
            this.toastService.error('donation not updated');
          }
        });
      } else {
        // Add new service
        this.donationService.adddonation(this.donationForm.value).subscribe((res) => {
          if (res.status) {
            this.toastService.success('donation added successfully');
            this.router.navigate(['/donation/donation-list']); // Redirect after success

          } else {
            this.toastService.error('donation not added');
          }
        });
      }
    } else {
      console.log('Form is invalid');
    }
  }

}

