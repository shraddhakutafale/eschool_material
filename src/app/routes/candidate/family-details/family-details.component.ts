import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CandidateService } from '../candidate.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-family-details',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './family-details.component.html',
  styleUrls: ['./family-details.component.scss']
})
export class FamilyDetailsComponent {
  
  private fb = inject(FormBuilder);
  private router = inject(Router);
    private candidateService = inject(CandidateService);
      private toast = inject(ToastrService);
    
  

 familyForm = this.fb.group({
  value: [''],              // familyValue
  type: [''],               // familyType
  status: [''],             // familyStatus
    income: [''],                // ADD THIS

  fatherOccupation: [''],
  motherOccupation: [''],
  noOfBrothers: [''],
  noOfSisters: [''],
  sisterMarried: [''],
  aboutFamily: [''],
});
candidateId: number = 0;
businessId: number = 0;

ngOnInit() {
  this.candidateId = Number(localStorage.getItem('candidateId')) || 0;

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  this.businessId = user?.businessId ?? 0;
}


 saveAndNext() {

  if (this.familyForm.invalid) {
    return;
  }

  const formData = new FormData();

  // Append form values
  Object.keys(this.familyForm.value).forEach(key => {
    formData.append(key, this.familyForm.value[key] ?? '');
  });

  // Required by backend
  formData.set('candidateId', String(this.candidateId));
  formData.set('createdBy', String(this.businessId));
  formData.set('modifiedBy', String(this.businessId));

  this.candidateService.addFamily(formData)
    .subscribe({
      next: (res: any) => {
        if (res.status) {
          this.toast.success("Family details saved");
          this.router.navigate(['/candidate/partners-preference']);
        } else {
          // this.toast.error(res.message);
        }
      },
      error: () => {
        // this.toast.error("Server Error");
      }
    });
}

    
goPrevious() {
  this.router.navigate(['candidate/professional-info']);
}
  }

