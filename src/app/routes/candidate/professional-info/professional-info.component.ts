import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CandidateService } from '../candidate.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-professional-info',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './professional-info.component.html',
  styleUrl: './professional-info.component.scss'
})
export class ProfessionalInfoComponent {
  professionalForm: FormGroup;
  private readonly router = inject(Router);
  private candidateService = inject(CandidateService);
    private toast = inject(ToastrService);
  
  businessId: number = 0;
candidateId: number = 0;

  
isUploading = false;
  constructor(private fb: FormBuilder) {
  this.professionalForm = this.fb.group({
  highestEducation: ['', Validators.required],
  college: ['', Validators.required],  // DB field = college
  employedIn: [''],
  occupation: ['', Validators.required],
  organizationName: [''],
  currencyType: [''],
  annualIncome: [''],

  // LOCATION
  country: [''],
  residingState: [''],
  residingCity: [''],
  citizenship: [''],
  currentCity: [''],

  // HOBBIES
  hobbies: [''],
  musicGenre: [''],
  booksType: [''],
  movieType: [''],
  sports: [''],
  cuisine: [''],
  languagesKnown: ['']
});

  }

 saveAndNext() {

  if (this.professionalForm.invalid) {
    // Show toast if needed
    return;
  }

  const formData = new FormData();

  // Append all form controls
  Object.keys(this.professionalForm.value).forEach(key => {
    formData.append(key, this.professionalForm.value[key] ?? '');
  });

  // Add businessId from decoded token
  formData.set('businessId', String(this.businessId));

  // Very important → send candidateId for updating location + hobbies
  formData.set('candidateId', String(this.candidateId));

  this.isUploading = true;

  this.candidateService.addProfessional(formData)
    .subscribe({
      next: (res: any) => {
        this.isUploading = false;

        if (res.status) {
          this.toast.success("Professional details saved");
          this.router.navigate(['candidate/family-details']);
        } else {
          // this.toast.error(res.message);
        }
      },

      error: () => {
        this.isUploading = false;
        // this.toast.error("Server Error");
      }
    });
}


    
goPrevious() {
  this.router.navigate(['candidate/add-candidate']);
}
  }

