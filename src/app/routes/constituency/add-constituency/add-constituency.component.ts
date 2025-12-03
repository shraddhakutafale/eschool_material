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
import { ConstituencyService } from '../constituency.service';
import { ParliamentService } from 'app/routes/parliament/parliament.service';
// import { DataService } from '../data.service';

@Component({
  selector: 'app-add-constituency',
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

  ],
  templateUrl: './add-constituency.component.html',
  styleUrl: './add-constituency.component.scss'
})
export class AddConstituencyComponent {


  constituencyForm: FormGroup<any>;
  
    private dialog = inject(MtxDialog);

    private readonly sanitizer = inject(DomSanitizer);
    @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
    staffImages: any[] = [];
    profilePic: string | null = null;
    private readonly staffService= inject(StaffService);
    private readonly settingsservice = inject(SettingsService);
      private readonly constituencyService = inject(ConstituencyService);
  
    private readonly inventoryService= inject(InventoryService);
    private readonly authService = inject(AuthService);
      private readonly parliamentService = inject(ParliamentService);

    private readonly toastService = inject(ToastrService);
    imageChangedEvent: Event | null = null;
    croppedImage = '';
    units : any[] = [];
    
    private readonly el = inject(ElementRef);
    private readonly renderer = inject(Renderer2);
    // @Inject(MAT_DIALOG_DATA) public data: any;
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);
    public path: string = environment.uploadUrl;
    isUploading = false;
     parliamentList: any[] = [];
    list: any[] = [];
    isLoading = true;
    totalRecords = 0;
    pageSize = 10;
    page = 0;
    sortField = 'parliamentConstituencyId';
    sortOrder = 'desc';
    searchTerm = '';
    filter: any = {};
    selectedConstituencyId: number | null = null;

    stateList: any[] = [];
    districtList: any[] = [];

   constructor(private fb: FormBuilder) {
  // Initialize form with all constituency fields
  this.constituencyForm = this.fb.group({
    constituencyId: [''],
    constituencyCode: [''],
    constituencyName: [''],
    districtName: [''],
    stateName: ['Maharashtra'],  // default value
    constituencyNumber: [''],
    totalVoters: [''],
    reservationType: ['General'], // sensible default
    parliamentConstituencyId: ['']
  });

  // Check if we are editing an existing constituency (data passed via navigation state)
  const constituency = history.state.constituency;

  if (constituency && Object.keys(constituency).length > 0) {
    console.log('Editing existing constituency:', constituency);
    this.constituencyForm.patchValue(constituency);
  } else {
    console.log('Creating a new constituency');
  }
}


ngOnInit(): void {
  // Initialize empty form
  this.createForm();
    this.loadStates();
    this.loadDistricts();
     this.loadParliamentList();

  const constituency = history.state.constituency;
  if (constituency && Object.keys(constituency).length) {
    console.log('Editing existing constituency:', constituency);
    if (constituency.parliamentConstituencyId !== null) {
      constituency.parliamentConstituencyId = constituency.parliamentConstituencyId.toString();
    }

    this.constituencyForm.patchValue(constituency);

    // Load districts for the saved state
    if (constituency.stateName) {
      this.loadDistrictsByState(constituency.stateName, constituency.districtName);
    }
  } else {
    console.log('Creating a new constituency');
  }
}


loadStates(): void {
  this.constituencyService.getAllStates({ page: 1, perPage: 200 }).subscribe({
    next: (res: any) => {
      if (res.status && res.data) {
        this.stateList = res.data;
      }
    },
    error: (err) => {
      console.error('Error loading states', err);
    }
  });
}

loadDistricts(): void {
  this.constituencyService.getAllDistricts({ page: 1, perPage: 200 }).subscribe({
    next: (res: any) => {
      if (res.status && res.data && res.data.length > 0) {
        this.districtList = res.data;
      } else {
        console.warn('No districts found');
      }
    },
    error: (err) => {
      console.error('Error loading districts', err);
    }
  });
}

 loadParliamentList() {
  this.isLoading = true;

  const params = {
    page: this.page + 1,           // current page
    perPage: this.pageSize,        // items per page
    sortField: this.sortField || 'parliamentConstituencyId', // default sort field
    sortOrder: this.sortOrder || 'asc',                       // default sort order
    search: this.searchTerm || '',    // general search term
    filter: this.filter || null       // filter object from UI
  };

  this.parliamentService.getAllParliamentPaging(params)?.subscribe({
    next: (res: any) => {
      // Map the API data if needed
      this.parliamentList = res.data.map(item => ({
        ...item,
        constituencyId: item.parliamentConstituencyId,
        constituencyCode: item.constituencyCode,
        constituencyName: item.constituencyName,
        stateName: item.stateName,
        reservationType: item.reservationType
      }));

      // Optional: select first item by default
      if (this.parliamentList.length > 0) {
        this.selectedConstituencyId = this.parliamentList[0].constituencyId;
      }

      // Pagination info (optional)

      this.isLoading = false;
    },
    error: (err) => {
      console.error('Error fetching parliament list', err);
      this.parliamentList = [];
      this.isLoading = false;
    }
  });
}


  // Listen to DOB changes and calculate age
 


createForm(constituency: any = {}): void {
  this.constituencyForm = this.fb.group({
    constituencyId: [constituency.constituencyId || null],
    constituencyCode: [constituency.constituencyCode || '', [Validators.required]],
    constituencyName: [constituency.constituencyName || '', [Validators.required]],
    districtName: [constituency.districtName || '', [Validators.required]],
    stateName: [constituency.stateName || 'Maharashtra', [Validators.required]],
    constituencyNumber: [constituency.constituencyNumber || 0],
    totalVoters: [constituency.totalVoters || 0],
    reservationType: [constituency.reservationType || 'General'],
    parliamentConstituencyId: [constituency.parliamentConstituencyId || ''],
    // Timestamps (optional, handled by backend)
    created_at: [constituency.created_at || null],
    updated_at: [constituency.updated_at || null]
  });
}


addConstituency(): void {
  if (!this.constituencyForm) return;

  this.constituencyForm.markAllAsTouched();
  if (!this.constituencyForm.valid) return;

  const formData = new FormData();

  Object.keys(this.constituencyForm.value).forEach(key => {
    let value = this.constituencyForm.value[key];

    // Convert parliamentConstituencyId to number (or null if empty)
    if (key === 'parliamentConstituencyId') {
      value = value ? Number(value) : null;
    }

    formData.append(key, value !== null ? value.toString() : '');
  });

  const isUpdate = !!this.constituencyForm.value.constituencyId;
  const request$ = isUpdate
    ? this.constituencyService.update(formData)
    : this.constituencyService.addConstituency(formData);

  this.isUploading = true;

  request$.subscribe({
    next: (res: any) => {
      this.isUploading = false;
      if (res.status) {
        this.toastService.success(
          isUpdate ? 'Constituency updated successfully' : 'Constituency added successfully'
        );
        this.router.navigate(['/constituency']);
      } else {
        this.toastService.error(res.message || 'Operation failed');
      }
    },
    error: (err) => {
      this.isUploading = false;
      this.toastService.error('Server error. Please try again.');
      console.error('Save error:', err);
    }
  });
}

onStateChange(event: Event): void {
  const selectedState = (event.target as HTMLSelectElement).value;
   this.loadDistrictsByState(selectedState);

  if (!selectedState) {
    this.districtList = [];
    this.constituencyForm.patchValue({ districtName: '' });
    return;
  }

  // Load districts for the selected state
  this.constituencyService.getAllDistricts({ page: 1, perPage: 200, stateName: selectedState }).subscribe({
    next: (res: any) => {
      if (res.status && res.data && res.data.length > 0) {
        this.districtList = res.data;
        // Reset district selection
        this.constituencyForm.patchValue({ districtName: '' });
      } else {
        this.districtList = [];
        this.constituencyForm.patchValue({ districtName: '' });
      }
    },
    error: (err) => {
      console.error('Error loading districts', err);
      this.districtList = [];
      this.constituencyForm.patchValue({ districtName: '' });
    }
  });
}
loadDistrictsByState(stateName: string, selectedDistrict: string | null = null): void {
  this.constituencyService.getAllDistricts({ page: 1, perPage: 200, stateName }).subscribe({
    next: (res: any) => {
      if (res.status && res.data && res.data.length > 0) {
        this.districtList = res.data;
        if (selectedDistrict) {
          this.constituencyForm.patchValue({ districtName: selectedDistrict });
        } else {
          this.constituencyForm.patchValue({ districtName: '' });
        }
      } else {
        this.districtList = [];
        this.constituencyForm.patchValue({ districtName: '' });
      }
    },
    error: (err) => {
      console.error('Error loading districts', err);
      this.districtList = [];
      this.constituencyForm.patchValue({ districtName: '' });
    }
  });
}








}
