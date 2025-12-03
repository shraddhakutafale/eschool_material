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
  selector: 'app-add-fees',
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
  templateUrl: './add-fees.component.html',
  styleUrl: './add-fees.component.scss'
})
export class AddFeesComponent implements OnInit {

  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AddFeesComponent>);
  private readonly courseService = inject(CourseService);
  private readonly toastService = inject(ToastrService);
  private readonly businessContext = inject(BusinessContextService);
    private readonly authService = inject(AuthService);
  

  
  private data = inject(MAT_DIALOG_DATA);
  feesForm: FormGroup;
    businessId: number = 0;
      businessSub!: Subscription;

  constructor() {
    if(this.data) {
      this.feesForm = this.fb.group({
        feeId : [this.data.feeId],
        perticularName : [this.data.perticularName],
        amount : [this.data.amount],
        businessId: [this.data.businessId]




      });
    } else {
      this.feesForm = this.fb.group({
        perticularName: [''],
        amount: [''],
         businessId:[''],

      });
    }
    this.onFormChanges();
  }
  ngOnInit(): void {

       this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
    
       });  }

  onFormChanges(): void {
    this.feesForm.valueChanges.subscribe((values: { price: any; discount: any; }) => {
      const { price, discount } = values;
      if (price && discount >= 0) {
        const finalPrice = price - (price * discount) / 100;
        this.feesForm.patchValue({ finalPrice }, { emitEvent: false });
      }
    });
  }

  onSubmit(): void {
   console.log('Form Data:', this.feesForm.getRawValue());
   this.feesForm.markAllAsTouched();
     if (this.feesForm.valid) {
       this.feesForm.value.businessId = this.businessId || 0;

       if(this.feesForm.value.feeId === '' || this.feesForm.value.feeId === null || this.feesForm.value.feeId === '' || this.feesForm.value.feeId === null || this.feesForm.value.feeId === undefined || this.feesForm.value.feeId === '' || this.feesForm.value.feeId === null || this.feesForm.value.feeId === undefined){
         this.courseService.addfee(this.feesForm.value).subscribe((res: { status: any; }) => {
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
        
        this.feesForm.value.businessId = this.businessId || 0;
         this.courseService.updatefee(this.feesForm.value).subscribe((res: { status: any; }) => {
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
