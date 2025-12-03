import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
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
import { CourseService } from '../../course/course.service';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { SelectionService } from '@shared/services/selection.service';
import { SelectionModel } from '@angular/cdk/collections';
import { set } from 'date-fns';
import { AcademicsService } from '../academics.service';

@Component({
  selector: 'app-assign-subject-exam',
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
    MatCheckboxModule,
    FormsModule
  ],
  templateUrl: './assign-course-exam.component.html',
  styleUrl: './assign-course-exam.component.scss'
})
export class AssignCourseExamComponent implements OnInit {

  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AssignCourseExamComponent>);
  private readonly academicsService = inject(AcademicsService);
  private readonly courseService = inject(CourseService);
  private readonly toastService = inject(ToastrService);
  private readonly selectionService = inject(SelectionService);
  private data = inject(MAT_DIALOG_DATA);
  feeForm: FormGroup;

  courses: any[] = [];
  selectedCourse: string = '';

  subjects: any[] = [];
  previousSubjects: any[] = [];
  selection = new SelectionModel<any>(true, []);

  constructor() {

  }

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {
    this.courseService.getAll().subscribe((res) => {
      this.courses = res.data;
    });
  }

  onCourseChange(): void {
    this.loadSubjects();
  }

  // Toggle row selection
  toggleRow(row: any) {
    this.selection.toggle(row);
  }

  // Select or deselect all rows
  toggleAllRows(event: any) {
    if (event) {
      this.selection.select(...this.subjects);
    } else {
      this.selection.clear();
    }
  }

  // Check if all rows are selected
  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.subjects.length;
    return numSelected === numRows;
  }

  // Check if some but not all rows are selected
  isSomeSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.subjects.length;
    return numSelected > 0 && numSelected < numRows;
  }

  loadSubjects(): void {
    this.courseService.getAllSubject().subscribe((res) => {
      this.subjects = res.data;
    });

  }

  onSubmit(): void {
    console.log(this.subjects);
    if(this.selection.selected.length > 0) {
      const examSubjectMapArray = [];

      this.selection.selected.forEach((subject) => {
        if(this.previousSubjects.find((x) => x.subjectId === subject.subjectId)) {
          return;
        }else {
          examSubjectMapArray.push({ timetableId: '', examId: this.data.examId, subjectId: subject.subjectId, examDate: subject.examDate, startTime: subject.startTime, endTime: subject.endTime, totalMarks: subject.totalMarks, passingMarks: subject.passingMarks, isDeleted: 0 });
        }
      });

      this.previousSubjects.forEach((subject) => {
        if(!this.selection.selected.find((x) => x.subjectId === subject.subjectId)) {
          examSubjectMapArray.push({  timetableId: subject.timetableId, examId: this.data.examId, subjectId: subject.subjectId, examDate: subject.examDate, startTime: subject.startTime, endTime: subject.endTime, totalMarks: subject.totalMarks, passingMarks: subject.passingMarks, isDeleted: 1 });
        }
      });

      this.academicsService.assignSubject(examSubjectMapArray).subscribe((res) => {
        this.toastService.success(res.message);
        this.dialogRef.close(true);
      });
    } else {
      this.toastService.error('Please select at least one fee to assign');
    }

  }

   // Close the dialog
   onClose(): void {
     this.dialogRef.close(); // Close the dialog
   }


}
