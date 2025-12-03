import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { da } from 'date-fns/locale';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { CourseService } from '../course.service';
import { Subscription } from 'rxjs';
import { BusinessContextService } from 'app/routes/business-context.service';
import { AuthService } from '@core';

@Component({
  selector: 'app-add-fee',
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
  templateUrl: './add-fee.component.html',
  styleUrl: './add-fee.component.scss'
})
export class AddFeeComponent implements OnInit{

  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AddFeeComponent>);
  private readonly courseService = inject(CourseService);
  private readonly businessContext = inject(BusinessContextService);
  private readonly toastService = inject(ToastrService);
  private readonly authService = inject(AuthService);
  
  private data = inject(MAT_DIALOG_DATA);
  feeForm: FormGroup;
    businessId: number = 0;
    businessSub!: Subscription;
  

  constructor() {
    if(this.data) {
      this.feeForm = this.fb.group({
        feeId : [this.data.feeId],
        perticularName : [this.data.perticularName, Validators.required],
        amount : [this.data.amount, Validators.required],
        
        
      });
    } else {
      this.feeForm = this.fb.group({
        perticularName: ['', Validators.required],
        amount: ['', Validators.required],

      });
    }
    this.onFormChanges();
  }
  ngOnInit(): void {

       this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
    
       });
  }

  onFormChanges(): void {
    this.feeForm.valueChanges.subscribe((values: { price: any; discount: any; }) => {
      const { price, discount } = values;
      if (price && discount >= 0) {
        const finalPrice = price - (price * discount) / 100;
        this.feeForm.patchValue({ finalPrice }, { emitEvent: false });
      }
    });
  }

  onSubmit(): void {
   console.log('Form Data:', this.feeForm.getRawValue());
   this.feeForm.markAllAsTouched();
     if (this.feeForm.valid) {
     this.feeForm.value.businessId = this.businessId || 0;

       if(this.feeForm.value.feeId === '' || this.feeForm.value.feeId === null || this.feeForm.value.feeId === '' || this.feeForm.value.feeId === null || this.feeForm.value.feeId === undefined || this.feeForm.value.feeId === '' || this.feeForm.value.feeId === null || this.feeForm.value.feeId === undefined){
         this.courseService.addfee(this.feeForm.value).subscribe((res: { status: any; }) => {
           console.log(res);
           if (res.status) {
             console.log('fee added successfully');
             this.toastService.success('fee added successfully');
             this.dialogRef.close();
           }else{
             console.log('fee not added');
             this.toastService.error('fee not added');
           }
         });
       } else {
        this.feeForm.value.businessId = this.businessId || 0;

         this.courseService.updatefee(this.feeForm.value).subscribe((res: { status: any; }) => {
           console.log(res);
           if (res.status) {
             console.log('fee updated successfully');
             this.toastService.success('fee updated successfully');
             this.dialogRef.close();
           }else{
             console.log('fee not updated');
             this.toastService.error('fee not updated');
           }
         });
       }

     } else {
       console.log('Form is invalid');
     }
   }

   // Close the dialog
   onClose(): void {
     this.dialogRef.close(); // Close the dialog
   }


}
