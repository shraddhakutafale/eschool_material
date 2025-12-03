import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CandidateService } from '../candidate.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-partners-preference',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './partners-preference.component.html',
  styleUrls: ['./partners-preference.component.scss']
})
export class PartnersPreferenceComponent {

  partnerForm!: FormGroup;
  private readonly router = inject(Router);
  private readonly candidateService = inject(CandidateService);
    private toast = inject(ToastrService);
  

  // You must get this from localStorage or previous step
  candidateId = Number(localStorage.getItem('candidateId'));
  businessId = Number(localStorage.getItem('businessId'));

  constructor(private fb: FormBuilder) {
    this.partnerForm = this.fb.group({
      ageRange: [''],
      heightRange: [''],
      salaryRange: [''],
      city: ['', Validators.required],
      workingStatus: ['', Validators.required],
      education: [''],
      maritalStatus: [''],
      motherTongue: [''],
      physicalStatus: [''],
      bodyType: [''],
      profileCreatedBy: [''],
      eatingHabits: [''],
      drinkingHabits: [''],
      smokingHabits: ['']
    });
  }

  // Convert ranges into int values
  convertRange(range: string): number {
    if (!range) return 0;
    return parseInt(range.split(' ')[0]); // first number
  }

  saveAndNext() {
    let value = this.partnerForm.value;

    // Fix ranges for DB
    value.ageRange = this.convertRange(value.ageRange);
    value.heightRange = this.convertRange(value.heightRange);
    value.salaryRange = this.convertRange(value.salaryRange);

    // Add required IDs
    value.candidateId = this.candidateId;
    value.businessId = this.businessId;

    this.candidateService.addPartnersPreference(value).subscribe({
      next: (res: any) => {
        if (res.status) {
          this.toast.success("Partners Preference saved");
          this.router.navigate(['candidate/candidate']);
        } else {
          // alert(res.message || 'Failed to save');
        }
      },
      // error: () => alert("Server Error")
    });
  }

  goPrevious() {
    this.router.navigate(['candidate/family-details']);
  }
}
