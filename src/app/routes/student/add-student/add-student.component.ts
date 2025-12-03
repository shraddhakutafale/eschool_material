import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  Renderer2,
  AfterViewInit,
  OnInit,
  inject,
  ViewChild,
  Inject,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormArray,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { CropperComponent } from '@shared';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { StudentService } from '../student.service';
import { environment } from '@env/environment';
import { MatTabsModule } from '@angular/material/tabs';
import { LeadService } from 'app/routes/lead/lead.service';
import { CourseService } from 'app/routes/course/course.service';
import { Subscription } from 'rxjs';
import { BusinessContextService } from 'app/routes/business-context.service';
import { AuthService } from '@core';
import { LoadingSpinnerComponent } from '@shared/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-add-student',
  standalone: true,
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
    MatTabsModule,
    FormsModule,
    LoadingSpinnerComponent
  ],
  templateUrl: './add-student.component.html',
  styleUrls: ['./add-student.component.scss'],
})
export class AddStudentComponent implements AfterViewInit, OnInit {
  private dialog = inject(MtxDialog);
  private readonly studentService = inject(StudentService);
  private readonly businessContext = inject(BusinessContextService);
  private readonly courseService = inject(CourseService);
  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly leadService = inject(LeadService);
  private readonly authService = inject(AuthService);


  public path: string = environment.uploadUrl;
  @Inject(MAT_DIALOG_DATA) public data: any;

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  academicYears: string[] = [];
  selectedAcademicYear = '';

  studentImages: any[] = [];
  profilePic: string | null = null;

  businessId = 0;
  businessSub!: Subscription;

  student: any = {};
  itemId: string | null = null;

  imageChangedEvent: Event | null = null;
  croppedImage = '';
  units: any[] = [];
  itemCategories: any[] = [];
  studentForm: FormGroup<any>;
  courses: any[] = [];
  selectedCourse = '';
  isLoading = false;
  errorMessage = '';
  totalFee = 0;
  isUploading = false;

  constructor() {
    const student = history.state.student;
    this.createForm();
    // Check if the student is available in the state
    if (student) {
      console.log('Editing student with data:', student);
      this.setExistingImage(this.path + student.profilePic);
      this.student = student; // Assign the passed staff data
      this.studentForm.patchValue({
        studentId: student.studentId,
        studentCode: student.studentCode,
        generalRegisterNo: student.generalRegisterNo,
        mobileNo: student.mobileNo,
        firstName: student.firstName,
        middleName: student.middleName,
        lastName: student.lastName,

        motherName: student.motherName,
        gender: student.gender,
        birthDate: student.birthDate,
        birthPlace: student.birthPlace,
        nationality: student.nationality,
        religion: student.religion,
        category: student.category,
        cast: student.cast,
        subCast: student.subCast,
        motherTongue: student.motherTongue,
        bloodGroup: student.bloodGroup,
        aadharNo: student.aadharNo,
        dueDate: student.dueDate,
        medium: student.medium,
        profilePic: student.profilePic,
        registeredDate: student.registeredDate,
        academicYearId: student.academicYearId,
        selectedCourses: student.selectedCourses || [],
        selectedCourseNames: student.selectedCourseNames || '',
        rollNo: student.rollNo,
        rfid: student.rfid,
        businessId: student.businessId,
      });

    }
  }

  ngOnInit(): void {
     this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
    this.generateAcademicYears(2000);
    this.setSelectedAcademicYear();

    const state = history.state; // This is where the state is accessed
    if (state) {
      console.log(state);
      this.student = state.student;
      if (this.student) {
        this.studentForm.patchValue({
          firstName: this.student.firstName,
          lastName: this.student.lastName,
          gereralRegisterNo: this.student.gereralRegisterNo,


        });
      }
    } else {
      console.log('No state available');
    }
    this.loadAllCourses();
  });
  }

  generateAcademicYears(startYear: number): void {
    const currentYear = new Date().getFullYear();
    let year = startYear;

    // Loop through the years to generate academic years
    while (year <= currentYear) {
      const nextYear = year + 1;
      const academicYear = `${year}-${nextYear}`;
      this.academicYears.push(academicYear);
      year++;
    }
  }

  setSelectedAcademicYear(): void {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth(); // January is 0, February is 1, etc.

    let selectedYear = '';

    // If current month is May (month index 4) or later, use the current year to next year range
    if (currentMonth >= 4) {
      selectedYear = `${currentYear}-${currentYear + 1}`;
    } else {
      // If before May, use the previous year's range
      selectedYear = `${currentYear - 1}-${currentYear}`;
    }

    this.studentForm.get('academicYearId')?.setValue(selectedYear);
  }

loadAllCourses() {
  this.isLoading = true;
  this.courseService.getAll().subscribe(
    (data) => {
      console.log('All Courses:', data);
      this.courses = data.data.filter((course: any) => course.itemTypeId == 1);
      this.isLoading = false;

      // ✅ Patch course names (itemName) if editing
      if (this.student?.selectedCourses) {
        let selectedNames: string[] = [];

        if (typeof this.student.selectedCourses === 'string') {
          // If it's a comma-separated string like "AI Learning,Python"
          selectedNames = this.student.selectedCourses.split(',').map(s => s.trim());
        } else if (Array.isArray(this.student.selectedCourses)) {
          selectedNames = this.student.selectedCourses;
        }

        // 🔁 Patch the course names to the form
        this.studentForm.patchValue({
          selectedCourses: selectedNames
        });

        console.log('Patched selectedCourses:', selectedNames);
      }
    },
    error => {
      this.errorMessage = 'Failed to load courses';
      this.isLoading = false;
    }
  );
}


  onCourseChange(event: any) {
    console.log('Course change event:', event);
    const courseArray = event.value;
    this.totalFee = 0; // Reset total fee before recalculating

    // Store selected course names for display in student-list
    const selectedCourseNames = this.courses
      .filter(course => courseArray.includes(course.itemId))
      .map(course => course.itemName);

    console.log('Selected course names:', selectedCourseNames);

    // Store the course names in a hidden form field or as a separate property
    this.studentForm.patchValue({
      selectedCourseNames: selectedCourseNames.join(', ')
    });

    console.log('Updated form with selectedCourseNames:', this.studentForm.value.selectedCourseNames);

    // Calculate fees
    this.courses.forEach(course => {
      if (courseArray.includes(course.itemId)) {
        if (course.fees && Array.isArray(course.fees)) {
          course.fees.forEach((fees: { amount: number }) => {
            this.totalFee += fees.amount;
          });
        }
      }
    });
  }

  createForm(): void {
    this.studentForm = this.fb.group({
      studentId: [''],
      studentCode: [''],
      generalRegisterNo: [''],
      mobileNo: ['', [Validators.pattern('^[0-9]{10}$')]],
      firstName: ['', [Validators.required]],
      middleName: [''],
      lastName: ['', [Validators.required]],
      motherName: [''],
      gender: [''],
      birthDate: [''],
      birthPlace: [''],
      nationality: [''],
      religion: [''],
      category: [''],
      cast: [''],
      subCast: [''],
      motherTongue: [''],
      bloodGroup: [''],
      aadharNo: [''],
      dueDate: [''],
      medium: [''],
      profilePic: [''],
      registeredDate: [''],
      academicYearId: [''],
      selectedCourses: [[]],
      selectedCourseNames: [''], // Added field to store course names as string

      rollNo: [''],
      rfid: [''],
      businessId: [''],
    });
  }

  ngAfterViewInit(): void {
    const buttons = this.el.nativeElement.querySelectorAll('.size-btn');

    buttons.forEach((button: HTMLElement) => {
      this.renderer.listen(button, 'click', () => {
        // Remove 'active' class from all buttons
        buttons.forEach((btn: HTMLElement) => this.renderer.removeClass(btn, 'active'));

        // Add 'active' class to the clicked button
        this.renderer.addClass(button, 'active');
      });
    });
  }

 onFileChange(event: any) {
  const file = event.target.files[0];

  if (file) {
    const dialog = this.dialog.originalOpen(CropperComponent, {
      data: { event, cropRatio: 1 },
    });

    dialog.afterClosed().subscribe((result: any) => {
      if (result) {
        this.isUploading = true; // start loader when processing the cropped image

        const reader = new FileReader();
        reader.onload = (e: any) => {
          const resultData = e.target?.result as string;
          const uploadBox = this.el.nativeElement.querySelector('.upload-box');
          this.renderer.setStyle(uploadBox, 'background-image', `url(${resultData})`);
          this.profilePic = resultData;

          // stop loader after preview is set
          this.isUploading = false;
        };

        reader.readAsDataURL(result);
      } else {
        // cropper closed without result → stop loader
        this.isUploading = false;
      }
    });
  }
}


  setExistingImage(imagePath: string) {
    if (imagePath) {
      setTimeout(() => {
        const uploadBox = this.el.nativeElement.querySelector('.upload-box');
        if (uploadBox) {
          this.renderer.setStyle(uploadBox, 'background-image', `url(${imagePath})`);
        }
      }, 0);
    }
  }

  openFileChooser() {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: any) {
    const input = event.target as HTMLInputElement;
    // const file = event.target.files[0];
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      if (file) {
        const dialog = this.dialog.originalOpen(CropperComponent, {
          data: event,
        });
        dialog.afterClosed().subscribe((result: any) => {
          if (result) {
            console.log(result);
            const reader = new FileReader();
            reader.onload = (e: any) => {
              // Create Object URL
              const result = e.target?.result as string;
              this.studentImages.push(result); // Add the selected image to the array
            };

            reader.readAsDataURL(result);
          }
        });
      }
    }
  }

  base64ToBlob(base64Data: string): Blob {
    const byteCharacters = atob(base64Data.split(',')[1]); // Decode the base64 string
    const byteArrays = [];

    for (let offset = 0; offset < byteCharacters.length; offset += 1024) {
      const slice = byteCharacters.slice(offset, offset + 1024);
      const byteNumbers = new Array(slice.length);

      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }

    return new Blob(byteArrays, { type: 'image/jpeg' }); // Return as a Blob object (or change MIME type as needed)
  }

  addStudent(): void {
    this.studentForm.markAllAsTouched();
    console.log(this.studentForm.value);
    if (this.studentForm.valid) {
              this.studentForm.value.businessId = this.businessId || 0;

      const formData = new FormData();

      // Append all form data (other service details)
      for (const key in this.studentForm.value) {
        if (Object.prototype.hasOwnProperty.call(this.studentForm.value, key)) {
          formData.append(key, this.studentForm.value[key]);
        }
      }
      formData.append('itemTypeId', '2');

      // Convert and append the cover image (base64 to Blob)
      if (this.profilePic) {
        const profilePicBlob = this.base64ToBlob(this.profilePic);
        formData.append('profilePic', profilePicBlob, 'cover_image.jpg'); // Append as binary data
      }

      // Convert and append additional images (base64 to Blob)
      this.studentImages.forEach((studentImages, index) => {
        const imageBlob = this.base64ToBlob(studentImages);
        formData.append('images', imageBlob, `student_image_${index}.jpg`);
      });

      // Check if serviceId exists to decide whether to update or add
      if (this.studentForm.value.studentId) {
        // Update existing service
        this.studentForm.value.businessId = parseInt(this.businessId as any, 10) || 0;
        this.studentService.updatestudent(formData).subscribe(res => {
          if (res.status) {
            this.toastService.success('Student updated successfully');
            this.router.navigate(['/student/student-list']); // Redirect after success
          } else {
            this.toastService.error('Student not updated');
          }
        });
      } else {
        // Add new service
        this.studentForm.value.businessId = parseInt(this.businessId as any, 10) || 0;
        this.studentService.addStudent(formData).subscribe(res => {
          if (res.status) {
            if (this.student) {
              this.student.status = 'coneverted';
              this.studentService.updateStudent(this.student).subscribe(res => {
                if (res.status) {
                  this.toastService.success('student added successfully');
                } else {
                  this.toastService.error('student not added');
                }
              });
            }
            this.toastService.success('Student added successfully');
            this.router.navigate(['/student/student-list']); // Redirect after success
          } else {
            this.toastService.error('Student not added');
          }
        });
      }
    } else {
      console.log('Form is invalid');
    }
  }
}
