import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Inject, inject, OnInit, Renderer2, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@core';
import { environment } from '@env/environment';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { CropperComponent } from '@shared';
import { LoadingSpinnerComponent } from '@shared/loading-spinner/loading-spinner.component';
import { InventoryService } from 'app/routes/inventory/inventory.service';
import { AddDepartmentComponent } from 'app/routes/settings/add-department/add-department.component';
import { SettingsService } from 'app/routes/settings/settings.service';
import { MenuTypeComponent } from 'app/routes/staff/menu-type/menu-type.component';
import { StaffService } from 'app/routes/staff/staff.service';
import { ToastrService } from 'ngx-toastr';
import { Subscription, switchMap } from 'rxjs';
import { VoterService } from '../voter.service';

@Component({
  selector: 'app-add-voter',
  imports: [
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
  ],
  templateUrl: './add-voter.component.html',
  styleUrl: './add-voter.component.scss'
})
export class AddVoterComponent {

  
      private dialog = inject(MtxDialog);
      private readonly sanitizer = inject(DomSanitizer);
      @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
      staffImages: any[] = [];
      profilePic: string | null = null;
      private readonly staffService= inject(StaffService);
      private readonly settingsservice = inject(SettingsService);
    
      private readonly inventoryService= inject(InventoryService);
      private readonly authService = inject(AuthService);
      private readonly voterService = inject(VoterService);
    voterForm: FormGroup<any>;

  ngOnInit(): void {
  let voterData = history.state.data || null; // Get the voter data from navigation state

  // If route param has an ID, optionally fetch from API
  const voterIdStr = this.route.snapshot.paramMap.get('id');
  const voterId = voterIdStr ? Number(voterIdStr) : null;

  if (voterId && !voterData) {
    // Fetch voter from API if ID exists but no data passed
    this.voterService.getVoterById(voterId).subscribe({
      next: (res: any) => {
        if (res.status && res.data) {
          voterData = res.data;
          this.createForm(voterData); // Pass fetched data safely
          this.patchVoterForm(voterData); // Ensure patch works
        } else {
          this.createForm(); // fallback empty form
        }
      },
      error: (err) => {
        console.error('Error fetching voter:', err);
        this.createForm(); // fallback empty form
      }
    });
  } else {
    this.createForm(voterData || {}); // Pass empty object if null
    if (voterData) {
      this.patchVoterForm(voterData);
    }
  }
}




    voter: any = {};
  isLoading = true;
  typeList: { title: string; [key: string]: any }[] = [];

  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  imageChangedEvent: Event | null = null;
  croppedImage = '';
  units : any[] = [];
  businessId: number = 0;
  businessSub!: Subscription;
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  @Inject(MAT_DIALOG_DATA) public data: any;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  public path: string = environment.uploadUrl;
  isUploading = false;

  createForm(voter: any = {}): void {
  this.voterForm = this.fb.group({
    id: [voter.id || null],

    // Only required fields
    epic_no: [voter.epic_no || '', [Validators.required]],
    full_name: [voter.full_name || '', [Validators.required]],

    // Optional fields
    husband_father_name: [voter.husband_father_name || ''],
    relation_type: [voter.relation_type || ''],
    first_name: [voter.first_name || ''],
    last_name: [voter.last_name || ''],
    father_name: [voter.father_name || ''],
    age: [voter.age || ''],
    gender: [voter.gender || ''],
    address: [voter.address || ''],
    booth_no: [voter.booth_no || ''],
    serial_no: [voter.serial_no || ''],
    part_no: [voter.part_no || ''],
    assembly_code: [voter.assembly_code || ''],
    ward_no: [voter.ward_no || ''],
    source_page: [voter.source_page || ''],
    profilePhoto: [voter.profilePhoto || '']
  });
}


patchVoterForm(voter: any) {
  if (!voter) return;

  const patchData: any = {
    id: voter.id ?? null,
    epic_no: voter.epic_no ?? voter.epicNo ?? '',
    full_name: voter.full_name ?? voter.fullName ?? '',
    husband_father_name: voter.husband_father_name ?? voter.husbandFatherName ?? '',
    relation_type: voter.relation_type ?? voter.relationType ?? '',
    first_name: voter.first_name ?? voter.firstName ?? '',
    last_name: voter.last_name ?? voter.lastName ?? '',
    father_name: voter.father_name ?? voter.fatherName ?? '',
    age: voter.age ?? '',
    gender: voter.gender ?? '',
    address: voter.address ?? '',
    booth_no: voter.booth_no ?? voter.boothNo ?? '',
    serial_no: voter.serial_no ?? voter.serialNo ?? '',
    part_no: voter.part_no ?? voter.partNo ?? '',
    assembly_code: voter.assembly_code ?? voter.assemblyCode ?? '',
    ward_no: voter.ward_no ?? voter.wardNo ?? '',
    source_page: voter.source_page ?? voter.sourcePage ?? '',
    profilePhoto: voter.profilePhoto ?? ''
  };

  // Only patch keys that exist in the form
  Object.keys(patchData).forEach(key => {
    if (this.voterForm.contains(key)) {
      this.voterForm.get(key)?.setValue(patchData[key]);
    }
  });

  // Image preview
  if (voter.profilePhoto) {
    this.profilePic = voter.profilePhoto;
  }
}


addVoter(): void {
  if (!this.voterForm) {
    console.error('Form not initialized');
    return;
  }

  // Mark all fields as touched for validation
  this.voterForm.markAllAsTouched();

  if (!this.voterForm.valid) {
    this.toastService.error('Please fill all required fields');
    return;
  }

  const formData = new FormData();

  // Append all form fields to FormData
  Object.keys(this.voterForm.value).forEach(key => {
    const val = this.voterForm.value[key];
    formData.append(key, val !== null && val !== undefined ? String(val) : '-');
  });

  // If updating existing voter
  if (this.voterForm.value.id) {
    formData.set('id', String(this.voterForm.value.id));
  }

  // Choose API: add or update
  const request$ = this.voterForm.value.id
    ? this.voterService.updateVoter(formData)
    : this.voterService.addVoter(formData);

  this.isUploading = true;

  request$.subscribe({
    next: (res: any) => {
      this.isUploading = false;

      if (res.status) {
        this.toastService.success(
          this.voterForm.value.id
            ? 'Voter updated successfully'
            : 'Voter added successfully'
        );

        // Navigate back to voter list
        this.router.navigate(['voter/voter']);
      } else {
        this.toastService.error(res.message || 'Operation failed');
      }
    },
    error: (err) => {
      this.isUploading = false;
      console.error('Server Error:', err);
      this.toastService.error('Server error occurred. Please try again.');
    }
  });
}




}
