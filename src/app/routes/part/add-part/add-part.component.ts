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
import { PartService } from '../part.service';
import { ConstituencyService } from 'app/routes/constituency/constituency.service';

@Component({
  selector: 'app-add-part',
  imports: [ MatDialogModule,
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
                CommonModule],
  templateUrl: './add-part.component.html',
  styleUrl: './add-part.component.scss'
})
export class AddPartComponent {
  
partForm: FormGroup<any>;
 businessId: number = 0;
    businessSub!: Subscription;
constituencyList: any[] = [];
selectedConstituencyId: number | null = null;
isLoading: boolean = false;
page: number = 0;
pageSize: number = 10;
sortField: string = 'constituencyId';
sortOrder: string = 'asc';
searchTerm: string = '';
filter: any = null;
isUploading: boolean = false;








districtList: string[] = [];
allDistricts: any[] = [];

stateList = [
 
];


  private dialog = inject(MtxDialog);
      private readonly sanitizer = inject(DomSanitizer);
      @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
      staffImages: any[] = [];
      profilePic: string | null = null;
      private readonly settingsservice = inject(SettingsService);
      private readonly partService = inject(PartService);
      private readonly inventoryService= inject(InventoryService);
      private readonly authService = inject(AuthService);
      private readonly constituencyService = inject(ConstituencyService);
      private readonly toastService = inject(ToastrService);
      private readonly router = inject(Router);
      private readonly fb = inject(FormBuilder);

ngOnInit() {
  this.createForm();

  this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;

    this.loadConstituencyList();
    this.loadStates();

    // WAIT for districts THEN try to patch
    this.LoadDistrict(() => {
      this.checkEditMode();
    });
  });
}

checkEditMode() {
  const part = history.state.data;

  if (!part || !Object.keys(part).length) {
    return; // new entry
  }

  console.log('Editing:', part);

  // Convert ID to string for dropdown
  if (part.constituencyId !== null) {
    part.constituencyId = part.constituencyId.toString();
  }

  // Populate districtList based on state
  this.districtList = this.allDistricts
    .filter((d: any) => d.state_name === part.stateName)
    .map((d: any) => d.dist_name);

  // 🔥 Patch ALL fields including partId
  this.partForm.patchValue({
    partId: part.partId,   // <———— MISSING EARLIER
    stateName: part.stateName,
    districtName: part.districtName,
    constituencyId: part.constituencyId,
    partNo: part.partNo,
    partName: part.partName
  });
}




    
createForm() {
  this.partForm = this.fb.group({
    partId: [null],                          // 🔥 Required for update
    stateName: ['', Validators.required],
    districtName: ['', Validators.required],
    constituencyId: ['', Validators.required],
    partNo: ['', Validators.required],
    partName: ['', Validators.required]
  });
}



       loadConstituencyList() {
  this.isLoading = true;

  const params = {
    page: this.page + 1,           // current page
    perPage: this.pageSize,        // items per page
    sortField: this.sortField || 'constituencyId', // default sort field
    sortOrder: this.sortOrder || 'asc',           // default sort order
    search: this.searchTerm || '',    // general search term
    filter: this.filter || null       // filter object from UI
  };

  this.constituencyService.getAllConstituencyPaging(params)?.subscribe({
    next: (res: any) => {
      // Map API data properly
      this.constituencyList = res.data.map(item => ({
        constituencyId: item.constituencyId,
        constituencyCode: item.constituencyCode,
        constituencyName: item.constituencyName,
        districtName: item.districtName,
        stateName: item.stateName,
        constituencyNumber: item.constituencyNumber,
        totalVoters: item.totalVoters,
        reservationType: item.reservationType,
        parliamentConstituencyId: item.parliamentConstituencyId,
        created_at: item.created_at,
        updated_at: item.updated_at
      }));

      // Optional: select first item by default
      if (this.constituencyList.length > 0) {
        this.selectedConstituencyId = this.constituencyList[0].constituencyId;
      }

      // Pagination info (optional)
      
      this.isLoading = false;
    },
    error: (err) => {
      console.error('Error fetching constituency list', err);
      this.constituencyList = [];
      this.isLoading = false;
    }
  });
}

loadStates(): void {
  this.partService.getAllStates({ page: 1, perPage: 200 }).subscribe({
    next: (res: any) => {
      if (res.status && res.data) {
        this.stateList = res.data; // store all states here
        console.log('States loaded:', this.stateList);
      }
    },
    error: (err) => {
      console.error('Error loading states', err);
    }
  });
}
LoadDistrict(callback?: () => void): void {
  this.partService.getAllDistrictPaging({ page: 1, perPage: 500 }).subscribe({
    next: (res: any) => {
      if (res.status && res.data) {

        this.allDistricts = res.data;

        this.stateList = [
          ...new Set(this.allDistricts.map((d: any) => d.state_name))
        ];

        this.districtList = [];

        if (callback) callback();  // 🔥 ensure patch happens after district load
      }
    },
  });
}




addPart(): void {
  if (!this.partForm) return;

  this.partForm.markAllAsTouched();
  
  if (this.partForm.invalid) return;

  const formValue = this.partForm.value;

  // Ensure constituencyName is set (important!)
  const selected = this.constituencyList.find(
    c => c.constituencyId == formValue.constituencyId
  );

  if (!selected) {
    this.toastService.error("Invalid constituency selected");
    return;
  }

  formValue.constituencyName = selected.constituencyName;

  const request$ = formValue.partId
    ? this.partService.update(formValue)     // UPDATE
    : this.partService.addPart(formValue);   // ADD

  this.isUploading = true;

  request$.subscribe({
    next: (res: any) => {
      this.isUploading = false;

      if (res.status) {
        this.toastService.success(
          formValue.partId
            ? 'Part updated successfully'
            : 'Part added successfully'
        );

        this.router.navigate(['/part/part']);
      } else {
        this.toastService.error(res.message || 'Operation failed');
      }
    },
    error: () => {
      this.isUploading = false;
      this.toastService.error('Server error');
    }
  });
}




onConstituencyChange(event: any) {
  const id = event.target.value;

  const selected = this.constituencyList.find(c => c.constituencyId == id);

  if (selected) {
    this.selectedConstituencyId = selected.constituencyId;
  }
}
onStateChange(event: Event) {
  const target = event.target as HTMLSelectElement;
  const selectedState = target.value;

  this.districtList = this.allDistricts
    .filter((d: any) => d.state_name === selectedState)
    .map((d: any) => d.dist_name);

  this.partForm.patchValue({ districtName: '' });
}



}
