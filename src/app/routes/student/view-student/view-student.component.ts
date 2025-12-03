import { Component, Inject, inject, OnInit } from '@angular/core';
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
import { StudentService } from '../student.service';

@Component({
  selector: 'app-view-student',
  imports:[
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
  templateUrl: './view-student.component.html',
  styleUrls: ['./view-student.component.scss']
})
export class ViewStudentComponent {
  uploadUrl = 'http://localhost:8080/uploads/'; // Adjust this to match your server path

  constructor(
    public dialogRef: MatDialogRef<ViewStudentComponent>,
    @Inject(MAT_DIALOG_DATA) public student: any
  ) {
    console.log('Student Data:', this.student);
  }

  getImageUrl(imagePath: string): string {
    if (!imagePath) {
      return '/images/heros/img1.jpeg'; // Default fallback image
    }
    return `${this.uploadUrl}${imagePath}`;
  }

  close() {
    this.dialogRef.close();
  }
}

