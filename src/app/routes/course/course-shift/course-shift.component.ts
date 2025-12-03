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
import { CourseService } from '../course.service';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { SelectionService } from '@shared/services/selection.service';
import { SelectionModel } from '@angular/cdk/collections';
import { set } from 'date-fns';
import { StudentService } from 'app/routes/student/student.service';

@Component({
  selector: 'app-course-shift',
  imports: [CommonModule,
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
      MatCheckboxModule],
  templateUrl: './course-shift.component.html',
  styleUrl: './course-shift.component.scss'
})
export class CourseShiftComponent implements OnInit{
  
    private fb = inject(FormBuilder);
    private dialogRef = inject(MatDialogRef<CourseShiftComponent>);
    private readonly courseService = inject(CourseService);
        private readonly studentService = inject(StudentService);

    private readonly toastService = inject(ToastrService);
    private readonly selectionService = inject(SelectionService);
    private data = inject(MAT_DIALOG_DATA);
    feeForm: FormGroup;
  
    shifts: any[] = [];
    previousShifts: any[] = [];
    selection = new SelectionModel<any>(true, []);
  
    constructor() {
      this.loadShifts();
    }
  
    ngOnInit(): void {
  
    }
  
    // Toggle row selection
    toggleRow(row: any) {
      this.selection.toggle(row);
    }
  
    // Select or deselect all rows
    toggleAllRows(event: any) {
      if (event) {
        this.selection.select(...this.shifts);
      } else {
        this.selection.clear();
      }
    }
  
    // Check if all rows are selected
    isAllSelected(): boolean {
      const numSelected = this.selection.selected.length;
      const numRows = this.shifts.length;
      return numSelected === numRows;
    }
  
    // Check if some but not all rows are selected
    isSomeSelected(): boolean {
      const numSelected = this.selection.selected.length;
      const numRows = this.shifts.length;
      return numSelected > 0 && numSelected < numRows;
    }
  
    loadShifts(): void {
      this.courseService.getAllShift().subscribe((res) => {
        this.shifts = res.data;
      });
  
      this.loadAssignedShifts();
  
    }
  
    loadAssignedShifts(): void {
      this.courseService.getAssignedShifts({ itemId: this.data.itemId}).subscribe((res) => {
        this.previousShifts = res.data;
        this.shifts.forEach((shift) => {
          this.previousShifts.forEach((selectedShift) => {
            if(shift.shiftId === selectedShift.shiftId) {
              this.selection.select(shift);
            }
          });
        });
      });
    }
onSubmit(): void {
  if (this.selection.selected.length === 1) {
    const selectedShift = this.selection.selected[0];

    const payload = {
      studentId: this.data?.studentId, // comes from parent dialog open
      shiftId: selectedShift?.shiftId,
    };

    // ✅ Debug payload
    console.log('🔍 Payload:', payload);

    if (!payload.studentId || !payload.shiftId) {
      this.toastService.error('studentId or shiftId is missing!');
      return;
    }

    this.studentService.assignShiftToStudent(payload).subscribe({
      next: (res) => {
        this.toastService.success(res.message);
        this.dialogRef.close(true);
      },
      error: (err) => {
        console.error('❌ API Error:', err);
        this.toastService.error('Failed to assign shift');
      }
    });
  } else {
    this.toastService.error('Please select exactly one shift');
  }
}


  
     // Close the dialog
     onClose(): void {
       this.dialogRef.close(); // Close the dialog
     }
  
  
  

}
