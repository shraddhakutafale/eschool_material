import { Component, inject, OnInit } from '@angular/core';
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

import { AcademicsService } from '../academics.service';
import { Router } from '@angular/router';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';
@Component({
  selector: 'app-add-exam',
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
  templateUrl: './add-exam.component.html',
  styleUrl: './add-exam.component.scss'
})
export class AddExamComponent implements OnInit {
examForm: FormGroup;
  businessId: number = 0;
  businessSub!: Subscription;
  
  private fb = inject(FormBuilder);
   private readonly academicsService= inject(AcademicsService);
  private readonly businessContext = inject(BusinessContextService);

   private readonly toastService = inject(ToastrService);
   private dialogRef = inject(MatDialogRef<AddExamComponent>);
  private readonly router = inject(Router);
   private data = inject(MAT_DIALOG_DATA);
       private readonly authService = inject(AuthService);
   

   constructor() {
    if (this.data) {
     this.examForm = this.fb.group({
      examId: [this.data.examId],
      examName: [this.data.examName],
      examCode: [this.data.examCode],
      description: [this.data.description],
      businessId: [this.data.businessId],

     });

    }else{
      this.examForm = this.fb.group({
        examName: [''],
        examCode: [''],
        description: [''],
        businessId: [''],

      });
    }
     this.onFormChanges();
   }
  ngOnInit(): void {
 this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
    });   }



   onFormChanges(): void {
     this.examForm.valueChanges.subscribe((values: { price: any; discount: any; }) => {
       const { price, discount } = values;
       if (price && discount >= 0) {
         const finalPrice = price - (price * discount) / 100;
         this.examForm.patchValue({ finalPrice }, { emitEvent: false });
       }
     });
   }


   onSubmit(): void {
    console.log('Form Data:', this.examForm.getRawValue());
    this.examForm.markAllAsTouched();
      if (this.examForm.valid) {
        this.examForm.value.businessId = this.businessId || 0;

        if(this.examForm.value.examId === ''|| this.examForm.value.examId === null || this.examForm.value.examId === undefined){
          this.academicsService.addExam(this.examForm.value).subscribe((res: { status: any; }) => {
            console.log(res);
            if (res.status) {
              console.log('Exam added successfully');
              this.toastService.success('Exam added successfully');
              this.dialogRef.close();
            }else{
              console.log('Exam not added');
              this.toastService.error('Exam not added');
            }
          });
        } else {
          // eslint-disable-next-line max-len
          this.examForm.value.businessId = this.businessId || 0;
          this.academicsService.updateExam(this.examForm.value).subscribe((res: { status: any; }) => {
            console.log(res);
            if (res.status) {
              console.log('Exam updated successfully');
              this.toastService.success('Exam updated successfully');
              this.dialogRef.close();
            }else{
              console.log('Exam not updated');
              this.toastService.error('Exam not updated');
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
