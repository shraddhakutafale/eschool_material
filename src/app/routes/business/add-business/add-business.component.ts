import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { BusinessService } from '../business.service';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-add-business',
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    CommonModule,
    MatOptionModule,
    ReactiveFormsModule,
    MatIconModule,

  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './add-business.component.html',
  styleUrl: './add-business.component.scss'
})
export class AddBusinessComponent {
  businessForm: FormGroup;
   private fb = inject(FormBuilder);
   private readonly businessService= inject(BusinessService);
   private readonly businessContext = inject(BusinessContextService);

   private readonly toastService = inject(ToastrService);
   private data = inject(MAT_DIALOG_DATA);
   private dialogref = inject(MatDialogRef<AddBusinessComponent>);
    businessCategories : any[] = [];
    businessId: number = 0;
    businessSub!: Subscription;



   constructor() {
    if(this.data){
      this.businessForm = this.fb.group({
        businessName: ['', [Validators.required, Validators.minLength(3)]],
        businessDesc: ['' , Validators.maxLength(500)],
        timings: ['' , Validators.maxLength(500)],
        aboutUs: ['' , Validators.maxLength(500)],
        address: ['' , Validators.maxLength(500)],
        tags: ['' , Validators.maxLength(500)],
        businessCategoryId: ['' , Validators.maxLength(500)],
        photoBase64Url: ['' , Validators.maxLength(500)],
        logoUrl: ['' , Validators.maxLength(500)],
        themeColor: ['' , Validators.maxLength(500)],
        primaryContactNo: ['' , Validators.maxLength(500)],
        secondaryContactNo: ['' , Validators.maxLength(500)],
        pageUrl: ['' , Validators.maxLength(500)],
        userId: ['' , [Validators.required, Validators.minLength(3)]],
        businessId: [''],
     });
    }else {
      this.businessForm = this.fb.group({
        businessName: ['', [Validators.required, Validators.minLength(3)]],
        businessDesc: ['' , Validators.maxLength(500)],
        timings: ['' , Validators.maxLength(500)],
        aboutUs: ['' , Validators.maxLength(500)],
        address: ['' , Validators.maxLength(500)],
        tags: ['' , Validators.maxLength(500)],
        businessCategoryId: ['' , Validators.maxLength(500)],
        photoBase64Url: ['' , Validators.maxLength(500)],
        logoUrl: ['' , Validators.maxLength(500)],
        themeColor: ['' , Validators.maxLength(500)],
        primaryContactNo: ['' , Validators.maxLength(500)],
        secondaryContactNo: ['' , Validators.maxLength(500)],
        pageUrl: ['' , Validators.maxLength(500)],
        userId: ['' , [Validators.required, Validators.minLength(3)]],
        businessId: [''],
      });

    }
    this.onFormChanges();
    this.loadBusinessCategories();
   }
// start

    loadBusinessCategories() {
      this.businessService.getAllBusinessCategory().subscribe((res: any) => {
        this.businessCategories = res.data;
      });
    }

   onFormChanges(): void {
     this.businessForm.valueChanges.subscribe((values: { price: any; discount: any; }) => {
       const { price, discount } = values;
       if (price && discount >= 0) {
         const finalPrice = price - (price * discount) / 100;
         this.businessForm.patchValue({ finalPrice }, { emitEvent: false });
       }
     });
   }

     // Submit form data
     onSubmit(): void {
      console.log('Form Data:', this.businessForm.getRawValue());
      this.businessForm.markAllAsTouched();
        if (this.businessForm.valid) {
          if(this.businessForm.value.businessId === '' || this.businessForm.value.businessId === null || this.businessForm.value.businessId === undefined){
            this.businessService.addbusiness(this.businessForm.value).subscribe(res => {
              console.log(res);
              if (res.status) {
                console.log('Business added successfully');
                this.toastService.success('Business added successfully');
                this.dialogref.close();
              }else{
                console.log('Business not added');
                this.toastService.error('Business not added');
              }
            });
          } else {
            this.businessForm.value.businessId = this.businessId;
            this.businessService.updatebusiness(this.businessForm.value).subscribe(res => {
              console.log(res);
              if (res.status) {
                console.log('Business updated successfully');
                this.toastService.success('Business updated successfully');
                this.dialogref.close();
              }else{
                console.log('Business not updated');
                this.toastService.error('Business not updated');
              }
            });
          }

        } else {
          console.log('Form is invalid');
        }
      }

      // Close the dialog
      onClose(): void {
        this.dialogref.close(); // Close the dialog
      }
  }
