import { Component, ElementRef, inject, Renderer2 } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { CommonModule, formatDate } from '@angular/common';
import { ToastrService } from 'ngx-toastr';  // Ensure this import path is correct
import { MemberService } from '../member.service';
import { da, el, th } from 'date-fns/locale';
import { CropperComponent } from '@shared';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MemberReceiptComponent } from '../member-receipt/member-receipt.component';
import { Router } from '@angular/router';
import { environment } from '@env/environment';


@Component({
  selector: 'app-add-member',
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
    MatCardModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './add-member.component.html',
  styleUrls: ['./add-member.component.scss'],
})
export class AddMemberComponent implements OnInit {
  private readonly memberService = inject(MemberService);
  private readonly toastService = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MtxDialog);
    private readonly el = inject(ElementRef);
    private readonly renderer = inject(Renderer2);
  // private readonly dialogRef = inject(MatDialogRef<AddMemberComponent>);
  private fb = inject(FormBuilder);
  imageChangedEvent: Event | null = null;
  croppedImage = '';
  memberForm: FormGroup<any>;
  receiptData: any;
  profileImage: string | null = null;
  member:any;
  public path: string = environment.uploadUrl;


  // private data = inject(MAT_DIALOG_DATA);

  constructor() {
  //   if (this.data) {
  //     this.memberForm = this.fb.group({
  //       memberId: [this.data.memberId],
  //       type: [this.data.type, Validators.required],
  //       name: [this.data.name, [Validators.required, Validators.minLength(3)]],
  //       dob: [this.data.dob],
  //       bloodGroup: [this.data.bloodGroup],
  //       email: [this.data.email],
  //       mobileNo: [this.data.mobileNo, [Validators.required, Validators.pattern('[0-9]{10}')]],
  //       aadharCard: [this.data.aadharCard, Validators.required],
  //       address: [this.data.address, Validators.required],
  //       state: [this.data.state],
  //       district: [this.data.district],
  //       taluka: [this.data.taluka],
  //       pincode: [this.data.pincode],
  //       fees: [this.data.fees, Validators.required],
  //       transactionNo: [this.data.transactionNo, Validators.required],
  //       paymentMode: [this.data.paymentMode, Validators.required],
  //       transactionDate: [this.data.transactionDate, Validators.required],
  //       receiptNo: [this.data.receiptNo],
  //       razorpayNo: [this.data.razorpayNo, Validators.required],
  //   });
  // }else {
    this.memberForm = this.fb.group({
      type: ['', Validators.required],
      name: ['', [Validators.required]],
      dob: [''],
      bloodGroup: [''],
      email: [''],
      mobileNo: ['', [Validators.required, Validators.pattern('[0-9]{10}')]],
      aadharCard: [''],
      address: ['', Validators.required],
      state: ['',],
      district: ['',],
      taluka: ['',],
      pincode: ['', ],
      fees: ['', Validators.required],
      transactionNo: ['', Validators.required],
      paymentMode: ['', Validators.required],
      transactionDate: ['', Validators.required],
      receiptNo: [''],
      razorpayNo: ['', Validators.required],
    });

    // }
    const member = history.state.member;

    // Check if the staff is available in the state
    if (member) {
      console.log('Editing staff with data:', member);
      this.member = member;  // Assign the passed staff data
      this.setExistingImage(this.path + member.profileImage);
      this.createForm();  // Pass the staff to pre-fill the form
    } else {
      console.log('Creating a new staff');
      this.createForm();  // Empty form for creating a new staff
    }
    this.onFormChanges();
  }


  createForm(): void {
       if (this.member) {
       this.memberForm = this.fb.group({
        memberId: [this.member.memberId],
        type: [this.member.type, Validators.required],
        name: [this.member.name, [Validators.required, Validators.minLength(3)]],
        dob: [this.member.dob],
        bloodGroup: [this.member.bloodGroup],
        email: [this.member.email],
        mobileNo: [this.member.mobileNo, [Validators.required, Validators.pattern('[0-9]{10}')]],
        aadharCard: [this.member.aadharCard],
        address: [this.member.address, Validators.required],
        state: [this.member.state],
        district: [this.member.district],
        taluka: [this.member.taluka],
        pincode: [this.member.pincode],
        fees: [this.member.fees, Validators.required],
        transactionNo: [this.member.transactionNo, Validators.required],
        paymentMode: [this.member.paymentMode, Validators.required],
        transactionDate: [this.member.transactionDate, Validators.required],
        receiptNo: [this.member.receiptNo],
        razorpayNo: [this.member.razorpayNo, Validators.required],
    });
  }else {
    this.memberForm = this.fb.group({
      type: ['', Validators.required],
      name: ['', [Validators.required, Validators.minLength(3)]],
      dob: [''],
      bloodGroup: [''],
      email: [''],
      mobileNo: ['', [Validators.required, Validators.pattern('[0-9]{10}')]],
      aadharCard: [''],
      address: ['', Validators.required],
      state: ['',],
      district: ['',],
      taluka: ['',],
      pincode: ['', ],
      fees: ['', Validators.required],
      transactionNo: ['', Validators.required],
      paymentMode: ['', Validators.required],
      transactionDate: ['', Validators.required],
      receiptNo: [''],
      razorpayNo: ['', Validators.required],
    });
  }

  }

  ngOnInit(): void {
    this.memberForm.get('type')?.valueChanges.subscribe((selectedType) => {
      if (selectedType === 'tshirtWithID') {
        this.memberForm.patchValue({ fees: '500' });
      } else if (selectedType === 'onlyID') {
        this.memberForm.patchValue({ fees: '100' });
      }
    });
  }


  onFormChanges(): void {
    this.memberForm.valueChanges.subscribe(values => {
      const { price, discount } = values;
      if (price && discount >= 0) {
        const finalPrice = price - (price * discount) / 100;
        this.memberForm.patchValue({ finalPrice }, { emitEvent: false });
      }
    });
  }

  handlePaymentSuccess(response: any): void {
    this.memberForm.patchValue({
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

  onFileChange(event: any) {
    const file = event.target.files[0];

    if (file) {
      const dialog = this.dialog.originalOpen(CropperComponent, {
        data: { event:event, cropRatio: 1 },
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
            this.profileImage =result;

          };

          reader.readAsDataURL(result);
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

  addMember(): void {
    this.memberForm.markAllAsTouched();
    if (this.memberForm.valid) {
      const formData = new FormData();

      // Append all form data (other service details)
      for (const key in this.memberForm.value) {
        if (Object.prototype.hasOwnProperty.call(this.memberForm.value, key)) {
          formData.append(key, this.memberForm.value[key]);
        }
      }


      // Convert and append the cover image (base64 to Blob)
      if (this.profileImage) {
        const profileImageBlob = this.base64ToBlob(this.profileImage);
        formData.append('profileImage', profileImageBlob, 'profile_image.jpg'); // Append as binary data
      }

      // Check if memberId exists to decide whether to update or add
      if (this.memberForm.value.memberId) {
        // Update existing donation
        this.memberService.updatemember(formData).subscribe((res) => {
          if (res.status) {
            this.toastService.success('Member updated successfully');
            this.router.navigate(['/member/member-list']); // Redirect after success
          } else {
            this.toastService.error('Donation not updated');
          }
        });
      } else {
        // Add new donation
        this.memberService.addmember(formData).subscribe((res) => {
          if (res.status) {
            this.toastService.success('Member added successfully');
            this.router.navigate(['/member/member-list']);
          } else {
            this.toastService.error('Donation not added');
          }
        });
      }
    } else {
      console.log('Form is invalid');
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

}
