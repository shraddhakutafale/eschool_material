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
import { ParliamentService } from '../parliament.service';

@Component({
  selector: 'app-add-parliament',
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
              CommonModule
           ],
  templateUrl: './add-parliament.component.html',
  styleUrl: './add-parliament.component.scss'
})
export class AddParliamentComponent {

    private dialog = inject(MtxDialog);
    private readonly sanitizer = inject(DomSanitizer);
    @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
    staffImages: any[] = [];
    profilePic: string | null = null;
    private readonly staffService= inject(StaffService);
    private readonly settingsservice = inject(SettingsService);
      private readonly parliamentService = inject(ParliamentService);
  
    private readonly inventoryService= inject(InventoryService);
    private readonly authService = inject(AuthService);
  parliamentForm: FormGroup<any>;
      stateList: any[] = [];


      
ngOnInit(): void {
  // Initialize the form with default values
  this.createForm();

  // Load states for dropdown
  this.loadStates();

  // Check if we have data passed via router state (editing existing entry)
  const parliament = history.state.data;
  if (parliament && Object.keys(parliament).length) {
    console.log('Editing existing parliament:', parliament);

    // Ensure ID is string if used in select/input
    if (parliament.parliamentConstituencyId !== null) {
      parliament.parliamentConstituencyId = parliament.parliamentConstituencyId.toString();
    }

    // Patch form with existing data
    this.parliamentForm.patchValue(parliament);
  } else {
    console.log('Creating a new parliament entry');
  }
}


  
    parliamen: any = {};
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


createForm(parliament: any = {}): void {
  this.parliamentForm = this.fb.group({
    // Primary key (usually hidden, auto-incremented)
    parliamentConstituencyId: [parliament.parliamentConstituencyId || null],

    // Constituency Code
    constituencyCode: [parliament.constituencyCode || '', [Validators.required]],

    // Reservation Type (General/SC/ST)
    reservationType: [parliament.reservationType || ''],

    // Constituency Name
    constituencyName: [parliament.constituencyName || '', [Validators.required]],

    // State Name
    stateName: [parliament.stateName || '', [Validators.required]],

    // Constituency Number
    constituencyNumber: [parliament.constituencyNumber || ''],

    // Total Voters
    totalVoters: [parliament.totalVoters || ''],

    // Timestamps (optional, can be handled on backend)
    createdAt: [parliament.createdAt || null],
    updatedAt: [parliament.updatedAt || null],
  });
}
addParliament(): void {
  if (!this.parliamentForm) {
    console.error('Form not initialized');
    return;
  }

  // Mark all fields as touched to trigger validation
  this.parliamentForm.markAllAsTouched();
  if (!this.parliamentForm.valid) return;

  // Prepare form data for submission
  const formData = new FormData();
  Object.keys(this.parliamentForm.value).forEach(key => {
    const value = this.parliamentForm.value[key] !== null ? this.parliamentForm.value[key] : '-';
    formData.append(key, value);
  });

  // Ensure parliamentConstituencyId is included for updates
  const parliamentId = this.parliamentForm.value.parliamentConstituencyId;
  if (parliamentId) {
    formData.set('parliamentConstituencyId', String(parliamentId));
  }

  // Decide whether to call add or update API
  const request$ = parliamentId
    ? this.parliamentService.update(formData)
    : this.parliamentService.addParliament(formData);

  this.isUploading = true;

  request$.subscribe({
    next: (res: any) => {
      this.isUploading = false;
      if (res.status) {
        this.toastService.success(parliamentId ? 'Parliament updated' : 'Parliament added');
        this.router.navigate(['parliament/parliament']); // Redirect to parliament list
      } else {
        this.toastService.error(res.message || 'Operation failed');
      }
    },
    error: (err) => {
      this.isUploading = false;
      this.toastService.error('Server error');
      console.error('Parliament save error:', err);
    }
  });
}

loadStates(): void {
  this.parliamentService.getAllStates({ page: 1, perPage: 200 }).subscribe({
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


}
