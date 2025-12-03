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
  selector: 'app-add-shift',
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
  templateUrl: './add-shift.component.html',
  styleUrl: './add-shift.component.scss'
})
export class AddShiftComponent implements OnInit {
  shiftForm: FormGroup;
  private fb = inject(FormBuilder);
  private readonly courseService= inject(CourseService);
  private readonly toastService = inject(ToastrService);
  private dialogRef = inject(MatDialogRef<AddShiftComponent>);
  private readonly businessContext = inject(BusinessContextService);
    private readonly authService = inject(AuthService);
  
   private data = inject(MAT_DIALOG_DATA);
       businessId: number = 0;
       businessSub!: Subscription;




   constructor() {
    if (this.data) {
     this.shiftForm = this.fb.group({
      shiftId: [this.data.shiftId],
      shiftName: [this.data.shiftName, [Validators.required, Validators.minLength(3)]],
      startTime: [this.data.startTime, Validators.required],
      endTime: [this.data.endTime, Validators.required],
      emailTime: [this.data.emailTime],
     });

    }else{
      this.shiftForm = this.fb.group({
        shiftName: ['', [Validators.required, Validators.minLength(3)]],
       startTime: ['', Validators.required],
       endTime: ['', Validators.required],
       emailTime: [''],
      });
    }
     this.onFormChanges();
   }
  ngOnInit(): void {
 this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
    
       });  }



   onFormChanges(): void {
     this.shiftForm.valueChanges.subscribe((values: { price: any; discount: any; }) => {
       const { price, discount } = values;
       if (price && discount >= 0) {
         const finalPrice = price - (price * discount) / 100;
         this.shiftForm.patchValue({ finalPrice }, { emitEvent: false });
       }
     });
   }


   onSubmit(): void {
    console.log('Form Data:', this.shiftForm.getRawValue());
    this.shiftForm.markAllAsTouched();
      if (this.shiftForm.valid) {
                this.shiftForm.value.businessId = this.businessId || 0;

        if(this.shiftForm.value.shiftId === '' || this.shiftForm.value.shiftId === null || this.shiftForm.value.shiftId === undefined){
          this.courseService.addshift(this.shiftForm.value).subscribe((res: { status: any; }) => {
            console.log(res);
            if (res.status) {
              console.log('shift added successfully');
              this.toastService.success('shift added successfully');
              this.dialogRef.close();
            }else{
              console.log('shift not added');
              this.toastService.error('shift not added');
            }
          });
        } else {
          // eslint-disable-next-line max-len
                  this.shiftForm.value.businessId = this.businessId || 0;

          this.courseService.updateshift(this.shiftForm.value).subscribe((res: { status: any; }) => {
            console.log(res);
            if (res.status) {
              console.log('shift updated successfully');
              this.toastService.success('Shift updated successfully');
              this.dialogRef.close();
            }else{
              console.log('Shift not updated');
              this.toastService.error('shift not updated');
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
