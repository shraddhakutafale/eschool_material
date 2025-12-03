import { Component, ElementRef, Renderer2, ViewChild, inject, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { CropperComponent } from '@shared';
import { ToastrService } from 'ngx-toastr';

import { AuthService } from '@core';
import { CandidateService } from '../candidate.service';
import { environment } from '@env/environment';
import { LoadingSpinnerComponent } from '@shared/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-add-candidate',
  standalone: true,
  templateUrl: './add-candidate.component.html',
  styleUrl: './add-candidate.component.scss',

  imports: [
    CommonModule, ReactiveFormsModule, RouterModule,
    MatDialogModule, MatButtonModule, MatFormFieldModule,
    MatSelectModule, MatIconModule, MatInputModule, MatCardModule,
    MatDatepickerModule, MatNativeDateModule, MatTooltipModule, MtxDialogModule,    LoadingSpinnerComponent   // 👈 ADD THIS

  ]
})
export class AddCandidateComponent {

  private fb = inject(FormBuilder);
  private toast = inject(ToastrService);
  private router = inject(Router);
  private authService = inject(AuthService);
  private candidateService = inject(CandidateService);
  private dialog = inject(MtxDialog);
  private route = inject(ActivatedRoute);

  private el = inject(ElementRef);
  private renderer = inject(Renderer2);

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  candidateForm!: FormGroup;

  businessId = 0;
  isUploading = false;

  profilePic: string | null = null;
  idProofFile: File | string | null = null;
  resumeFile: File | string | null = null;

  candidate: any = null;
  uploadPath = environment.uploadUrl;

  constructor() {
    this.initForm();

    // Check Create OR Edit
    const state = history.state?.candidate;
    if (state) {
      this.candidate = state;
      this.candidateForm.patchValue(state);
      this.setExistingImage(this.uploadPath + state.profilePhoto);
      this.idProofFile = state.idProofFile;
      this.resumeFile = state.resumeFile;
    }
  }

  ngOnInit() {
    this.authService.user().subscribe(user => {
      this.businessId = user?.businessId ?? 0;
    });

    // Auto age calculation
    this.candidateForm.get('dob')?.valueChanges.subscribe((dob) => {
      if (dob) {
        this.candidateForm.get('age')?.setValue(this.calculateAge(dob));
      }
    });
  }

  // ----------------------
  // FORM INITIALIZATION
  // ----------------------
initForm() {
  this.candidateForm = this.fb.group({
    candidateId: [null],

    coverImage: [null],
    name: [''],
    about: [''],

    age: [''],
    height: [''],
    weight: [''],

    maritalStatus: [''],
    motherTongue: [''],
    physicalStatus: [''],
    bodyType: [''],
    profileCreatedBy: [''],

    eatingHabits: [''],
    drinkingHabits: [''],
    smokingHabits: [''],

    religion: [''],
    cast: [''],
    community: [''],

    stars: [''],
    rashi: [''],
    zodiac: [''],
    dosh: [''],

    otherCommunities: [''],

    country: [''],
    state: [''],
    residingCity: [''],
    currentCity: [''],
    citizenship: [''],

    hobbies: [''],
    musicGenre: [''],
    typeOfBooks: [''],
    typeOfMovies: [''],
    sports: [''],
    favCuisine: [''],
    knownLanguages: [''],

  });
}


  // ----------------------
  // AGE CALCULATION
  // ----------------------
  calculateAge(dob: string | Date) {
    const birth = new Date(dob);
    const today = new Date();

    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();

    if (months < 0) {
      years--;
      months += 12;
    }

    return `${years} Yr ${months} Months`;
  }

  // ----------------------
  // PROFILE PHOTO CROP & PREVIEW
  // ----------------------
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const dialog = this.dialog.originalOpen(CropperComponent, {
      data: { file, cropRatio: 1 }
    });

    dialog.afterClosed().subscribe((result: any) => {
      if (!result) return;

      if (typeof result === 'string') {
        this.profilePic = result;
        this.setProfilePreview(result);
      } else {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.profilePic = e.target.result;
          this.setProfilePreview(this.profilePic!);
        };
        reader.readAsDataURL(result);
      }
    });
  }

  setProfilePreview(image: string) {
    const box = this.el.nativeElement.querySelector('.upload-box');
    if (box) this.renderer.setStyle(box, 'background-image', `url(${image})`);
  }

  setExistingImage(path: string) {
    setTimeout(() => {
      const box = this.el.nativeElement.querySelector('.upload-box');
      this.renderer.setStyle(box, 'background-image', `url(${path})`);
    }, 50);
  }

  openFileChooser() {
    this.fileInput.nativeElement.click();
  }

  // ----------------------
  // UPLOADS
  // ----------------------
  onIdProofUpload(event: any) {
    const file = event.target.files[0];
    if (file) this.idProofFile = file;
  }

  onResumeUpload(event: any) {
    const file = event.target.files[0];
    if (file) this.resumeFile = file;
  }

  // ----------------------
  // SUBMIT FORM
  // ----------------------
  saveCandidate() {
    if (this.candidateForm.invalid) {
      this.toast.error('Fill required fields');
      return;
    }

    const formData = new FormData();

    Object.keys(this.candidateForm.value).forEach(key => {
      formData.append(key, this.candidateForm.value[key] ?? '');
    });

    formData.set('businessId', String(this.businessId));

    // Profile Photo
    if (this.profilePic && this.profilePic.startsWith('data:image')) {
      formData.append('profilePhoto', this.base64ToBlob(this.profilePic), `profile_${Date.now()}.jpg`);
    } else if (this.candidate?.profilePhoto) {
      formData.append('profilePhotoOld', this.candidate.profilePhoto);
    }

    // ID Proof
    if (this.idProofFile instanceof File) {
      formData.append('idProofFile', this.idProofFile, this.idProofFile.name);
    } else if (this.candidate?.idProofFile) {
      formData.append('idProofFileOld', this.candidate.idProofFile);
    }

    // Resume
    if (this.resumeFile instanceof File) {
      formData.append('resumeFile', this.resumeFile, this.resumeFile.name);
    } else if (this.candidate?.resumeFile) {
      formData.append('resumeFileOld', this.candidate.resumeFile);
    }

    this.isUploading = true;

    const api = this.candidate?.id
      ? this.candidateService.updateCandidate(formData)
      : this.candidateService.addCandidate(formData);

    api.subscribe({
      next: (res: any) => {
        this.isUploading = false;
        if (res.status) {
          this.toast.success(this.candidate?.id ? 'Updated successfully' : 'Registered successfully');

          this.router.navigate(['candidate/candidate']);
        } else {
          this.toast.error(res.message || 'Failed');
        }
      },
      error: () => {
        this.isUploading = false;
        this.toast.error('Server Error');
      }
    });
  }

  // Convert base64 → Blob
  base64ToBlob(base64: string): Blob {
    const byteChars = atob(base64.split(',')[1]);
    const byteArrays = [];

    for (let i = 0; i < byteChars.length; i += 512) {
      const slice = byteChars.slice(i, i + 512);
      const nums = new Array(slice.length);
      for (let j = 0; j < slice.length; j++) nums[j] = slice.charCodeAt(j);
      byteArrays.push(new Uint8Array(nums));
    }

    return new Blob(byteArrays, { type: 'image/jpeg' });
  }
goNext() {
  this.router.navigate(['candidate/professional-info']);
}

}
