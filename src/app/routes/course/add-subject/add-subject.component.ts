/* eslint-disable max-len */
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
import { AuthService } from '@core';

@Component({
  selector: 'app-add-subject',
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
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './add-subject.component.html',
  styleUrl: './add-subject.component.scss'
})
export class AddSubjectComponent implements OnInit{
  subjectForm: FormGroup;
   private readonly courseService = inject(CourseService);
   private readonly toastService = inject(ToastrService);
   private readonly dialogRef = inject(MatDialogRef<AddSubjectComponent>);
       private readonly authService = inject(AuthService);
   
   private fb = inject(FormBuilder);
   private data = inject(MAT_DIALOG_DATA);
      businessId: number = 0;
          businessSub!: Subscription;


   constructor() {
    if(this.data){
      this.subjectForm = this.fb.group({
        subjectId: [this.data.subjectId],
        subjectName	: [this.data.subjectName, [Validators.required, Validators.minLength(3)]],
        subjectDesc	: [this.data.subjectDesc, Validators.maxLength(500)],

     });
    }else{
      this.subjectForm = this.fb.group({
        subjectName: ['', [Validators.required, Validators.minLength(3)]],
        subjectDesc: ['' , Validators.maxLength(500)],

     });
    }
     this.onFormChanges();
   }
  ngOnInit(): void {
 this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
    
       });  }

   onFormChanges(): void {
     this.subjectForm.valueChanges.subscribe((values: { price: any; discount: any; }) => {
       const { price, discount } = values;
       if (price && discount >= 0) {
         const finalPrice = price - (price * discount) / 100;
         this.subjectForm.patchValue({ finalPrice }, { emitEvent: false });
       }
     });
   }

   onSubmit(): void {
    console.log('Form Data:', this.subjectForm.getRawValue());
    this.subjectForm.markAllAsTouched();
      if (this.subjectForm.valid) {
                        this.subjectForm.value.businessId = this.businessId || 0;

        if(this.subjectForm.value.subjectId === '' || this.subjectForm.value.subjectId === null || this.subjectForm.value.subjectId === undefined){
          this.courseService.addsubject(this.subjectForm.value).subscribe((res: { status: any; }) => {
            console.log(res);
            if (res.status) {
              console.log('subject added successfully');
              this.toastService.success('subject added successfully');
              this.dialogRef.close();
            }else{
              console.log('subject not added');
              this.toastService.error('subject not added');
            }
          });
        } else {
                          this.subjectForm.value.businessId = this.businessId || 0;

          this.courseService.updatesubject(this.subjectForm.value).subscribe((res: { status: any; }) => {
            console.log(res);
            if (res.status) {
              console.log('subject updated successfully');
              this.toastService.success('subject updated successfully');
              this.dialogRef.close();
            }else{
              console.log('subject not updated');
              this.toastService.error('subject not updated');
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
