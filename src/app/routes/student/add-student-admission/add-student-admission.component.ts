import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormControl, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { CommonModule } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { StudentService } from '../student.service';  // Service for API calls
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';

@Component({
  selector: 'app-add-student-admission',
  templateUrl: './add-student-admission.component.html',
  styleUrls: ['./add-student-admission.component.scss'],
  standalone: true,
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    CommonModule,
    ReactiveFormsModule,
    MatSelectModule,
    MatCheckboxModule,
    FormsModule
  ]
})
export class AddStudentAdmissionComponent implements OnInit {
  admissionForm!: FormGroup;
  admissionYears: number[] = [];
  selectedCourses: string[] = [];
  allCourses: string[] = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science']; // All available courses
  filteredCourses: string[] = [...this.allCourses]; // Initialize filtered courses with all courses
  searchQuery: string = '';
  fees: string = '';


  private readonly studentService = inject(StudentService);
  private readonly toastService = inject(ToastrService);
  private readonly dialogRef = inject(MatDialogRef<AddStudentAdmissionComponent>);

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    // Populate Admission Years Dropdown
    const currentYear = new Date().getFullYear();
    this.admissionYears = Array.from({ length: 10 }, (_, i) => currentYear - i);
    this.filteredCourses = [...this.allCourses]; // Load all courses initially


    // Initialize Form
    this.admissionForm = this.fb.group({
      firstName: [''],
      lastName: [''],
      mobile: ['', [Validators.pattern('^[0-9]{10}$')]],
      email: [''],
      admissionDate: [''],
      admissionYear: [''],
      courses: new FormControl([], { nonNullable: true }),  // ✅ Explicitly define as FormControl
      fees: ['']
    });
  }

  // Getter methods for easy access in the template
  get firstName() { return this.admissionForm.get('firstName'); }
  get lastName() { return this.admissionForm.get('lastName'); }
  get mobile() { return this.admissionForm.get('mobile'); }
  get email() { return this.admissionForm.get('email'); }
  get admissionDate() { return this.admissionForm.get('admissionDate'); }
  get admissionYear() { return this.admissionForm.get('admissionYear'); }
  get courses() { return this.admissionForm.get('courses'); }
 // Handle course selection change
 onCourseSelectionChange(event: any): void {
  this.selectedCourses = event.value;
}

// Filter courses dynamically based on search query
filterCourses(): void {
  const query = this.searchQuery.toLowerCase();

  if (query) {
    this.filteredCourses = this.allCourses.filter(course => course.toLowerCase().includes(query));
  } else {
    this.filteredCourses = [...this.allCourses]; // Reset when search is empty
  }
}
  // Form Submit
  onSubmit(): void {
    if (this.admissionForm.valid) {
      this.studentService.addStudent(this.admissionForm.value).subscribe((res: { status: boolean }) => {
        if (res.status) {
          console.log('Student admitted successfully');
          this.toastService.success('Student admitted successfully');
          this.dialogRef.close();
        } else {
          this.toastService.error('Admission failed');
        }
      });
    } else {
      console.log('Form is invalid');
    }
  }

  // Close the dialog
  onClose(): void {
    this.dialogRef.close();
  }
}
