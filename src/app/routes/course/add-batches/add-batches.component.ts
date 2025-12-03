import { Component, inject } from '@angular/core';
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
import { CourseService } from '../course.service';

@Component({
  selector: 'app-add-batches',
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
  templateUrl: './add-batches.component.html',
  styleUrl: './add-batches.component.scss',
})
export class AddBatchesComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AddBatchesComponent>);
  private readonly courseService = inject(CourseService);
  private readonly toastService = inject(ToastrService);
  private data = inject(MAT_DIALOG_DATA);
  batchesForm: FormGroup;

  constructor() {
    if (this.data) {
      this.batchesForm = this.fb.group({
        batchId: [this.data.batchId],
        batchName: [this.data.batchName],
        intake: [this.data.intake],
        startTime: [this.data.startTime],
        endTime: [this.data.endTime],
      });
    } else {
      this.batchesForm = this.fb.group({
        batchName: [''],
        intake: [''],
        startTime: [''],
        endTime: [''],
      });
    }
  }

  onSubmit(): void {
    console.log('Form Data:', this.batchesForm.getRawValue());
    this.batchesForm.markAllAsTouched();
    if (this.batchesForm.valid) {
      if (!this.batchesForm.value.batchId) {
        this.courseService.addBatch(this.batchesForm.value).subscribe((res: { status: any }) => {
          if (res.status) {
            this.toastService.success('Batch added successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Batch not added');
          }
        });
      } else {
        this.courseService.updateBatch(this.batchesForm.value).subscribe((res: { status: any }) => {
          if (res.status) {
            this.toastService.success('Batch updated successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Batch not updated');
          }
        });
      }
    } else {
      console.log('Form is invalid');
    }
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
