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
  selector: 'app-add-subjects',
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
  templateUrl: './add-subjects.component.html',
  styleUrl: './add-subjects.component.scss'
})
export class AddSubjectsComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AddSubjectsComponent>);
  private readonly courseService = inject(CourseService);
  private readonly toastService = inject(ToastrService);
  private data = inject(MAT_DIALOG_DATA);
  subjectsForm: FormGroup;

  constructor() {
    if (this.data) {
      this.subjectsForm = this.fb.group({
        subjectId: [this.data.subjectId],
        subjectName: [this.data.subjectName],
        description: [this.data.description]
      });
    } else {
      this.subjectsForm = this.fb.group({
        subjectName: [''],
        description: ['']
      });
    }
  }

  onSubmit(): void {
    console.log('Form Data:', this.subjectsForm.getRawValue());
    this.subjectsForm.markAllAsTouched();
    if (this.subjectsForm.valid) {
      if (!this.subjectsForm.value.subjectId) {
        this.courseService.addSubject(this.subjectsForm.value).subscribe((res: { status: any; }) => {
          if (res.status) {
            this.toastService.success('Subject added successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Subject not added');
          }
        });
      } else {
        this.courseService.updateSubject(this.subjectsForm.value).subscribe((res: { status: any; }) => {
          if (res.status) {
            this.toastService.success('Subject updated successfully');
            this.dialogRef.close();
          } else {
            this.toastService.error('Subject not updated');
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
