import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MtxDialogModule } from '@ng-matero/extensions/dialog';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '@core';
import { StudentService } from '../student.service';

@Component({
  selector: 'app-add-alumni',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MtxDialogModule
  ],
  templateUrl: './add-alumni.component.html',
  styleUrls: ['./add-alumni.component.scss']
})
export class AddAlumniComponent {
  private readonly fb = inject(FormBuilder);
  private readonly studentService = inject(StudentService);
  private readonly toastService = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);

  alumniForm: FormGroup;
  businessId: number = 0;
  isSaving = false;

  constructor() {
    this.alumniForm = this.fb.group({
      alumniId: [null],
      name: [''],
      gender: [''],
      mobileNo: [''],
      email: [''],
      address: [''],
      materialStatus: [''],
      currentStatus: [''],
      businessId: ['']
    });
  }

  ngOnInit(): void {
    this.authService.user().subscribe(user => {
      this.businessId = user?.businessId || 0;
      this.alumniForm.patchValue({ businessId: this.businessId });
    });

    const alumniData = history.state.alumni;
    if (alumniData) {
      this.alumniForm.patchValue(alumniData);
    }
  }

  addAlumni(): void {
    this.alumniForm.markAllAsTouched();
    if (this.alumniForm.invalid) return;

    const formValue = this.alumniForm.value;
    const formData = new FormData();

    Object.keys(formValue).forEach(key => {
      if (formValue[key] !== null && formValue[key] !== undefined) {
        formData.append(key, formValue[key]);
      }
    });

    this.isSaving = true;

    const request$ = formValue.alumniId
      ? this.studentService.updateAlumni(formData)
      : this.studentService.addAlumni(formData);

    request$
      .pipe(finalize(() => (this.isSaving = false)))
      .subscribe({
        next: res => {
          if (res.status) {
            this.toastService.success(
              formValue.alumniId
                ? 'Alumni updated successfully'
                : 'Alumni added successfully'
            );
            this.router.navigate(['/student/alumni-list']);
          } else {
            this.toastService.error(res.message || 'Operation failed');
          }
        },
        error: () => {
          this.toastService.error('Request failed');
        }
      });
  }
}
