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
import { DataService } from '../data.service';

@Component({
  selector: 'app-add-data',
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
            LoadingSpinnerComponent
  ],
  templateUrl: './add-data.component.html',
  styleUrl: './add-data.component.scss'
})
export class AddDataComponent {

  dataForm: FormGroup<any>;
  
    private dialog = inject(MtxDialog);

    private readonly sanitizer = inject(DomSanitizer);
    @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
    staffImages: any[] = [];
    profilePic: string | null = null;
    private readonly staffService= inject(StaffService);
    private readonly settingsservice = inject(SettingsService);
      private readonly dataservice = inject(DataService);
  
    private readonly inventoryService= inject(InventoryService);
    private readonly authService = inject(AuthService);
    
      
  
    data: any = {};
    isLoading = true;
    typeList: { title: string; [key: string]: any }[] = [];
  
    private readonly toastService = inject(ToastrService);
    imageChangedEvent: Event | null = null;
    croppedImage = '';
    units : any[] = [];
    businessId: number = 0;
    businessSub!: Subscription;
    private readonly el = inject(ElementRef);
    private readonly renderer = inject(Renderer2);
    // @Inject(MAT_DIALOG_DATA) public data: any;
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);
    public path: string = environment.uploadUrl;
    isUploading = false;
  
  constructor(private fb: FormBuilder) {
    // Initialize form
    this.dataForm = this.fb.group({
      fullName: [''],
      gender: [''],
      dob: [''],
      age: [''],
      mobileNo: [''],
      email: [''],
      address: [''],
      villageTown: [''],
      talukaBlock: [''],
      district: [''],
      state: [''],
      pincode: [''],
      voterIdNo: [''],
      wardBoothNo: [''],
      serialNo: [''],
      assemblyNo: [''],
      aadharNo: [''],
      voterCategory: [''],
      voterSubCategory: [''],
      locationCoord: [''], 
      profilePic: [null]
    });
        // Handle edit vs create
    const data = history.state.data;
    if (data) {
      console.log('Editing existing member:', data);
      this.setExistingImage(this.path + data.profilePic);
      this.data = data;
      this.dataForm.patchValue(data);
    } else {
      console.log('Creating a new member');
    }
  }

  ngOnInit(): void {
  this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
  });

  // Listen to DOB changes and calculate age
  this.dataForm.get('dob')?.valueChanges.subscribe((dobValue) => {
    if (dobValue) {
      const age = this.calculateAge(dobValue);
      this.dataForm.get('age')?.setValue(age);
    } else {
      this.dataForm.get('age')?.setValue('');
    }
  });
}
private calculateAge(dob: string | Date): string {
  const birthDate = new Date(dob);
  const today = new Date();

  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();

  if (months < 0) {
    years--;
    months += 12;
  }

  return `${years} Yr ${months} Month${months !== 1 ? 's' : ''}`;
}


    createForm(data: any = {}): void {
  this.dataForm = this.fb.group({
    fullName: [data.fullName || '', [Validators.required]],
    gender: [data.gender || '', [Validators.required]],
    dob: [data.dob || ''],
    age: [data.age || ''],
    mobileNo: [data.mobileNo || '', [Validators.required]],
    email: [data.email || '', [Validators.email]],
    address: [data.address || ''],
    villageTown: [data.villageTown || ''],
    talukaBlock: [data.talukaBlock || ''],
    district: [data.district || ''],
    state: [data.state || ''],
    pincode: [data.pincode || ''],
    voterIdNo: [data.voterIdNo || ''],
    wardBoothNo: [data.wardBoothNo || ''],
    serialNo: [data.serialNo || ''],
    assemblyNo: [data.assemblyNo || ''],
    aadharNo: [data.aadharNo || ''],
    voterCategory: [data.voterCategory || ''],
    voterSubCategory: [data.voterSubCategory || ''],
    locationCoord: [data.locationCoord || ''],
    profilePic: [data.profilePic || null],
    isActive: [data.isActive ?? 1],
  });

  // 👇 Auto-calculate Age whenever DOB changes
}

 onFileChange(event: any) {
  const file = event.target.files[0];

  if (file) {
    this.isUploading = true;

    const dialog = this.dialog.originalOpen(CropperComponent, {
      data: { event: event, cropRatio: 1 },
    });

    dialog.afterClosed().subscribe((croppedImage: any) => {
      if (croppedImage) {
        console.log('Cropped Result:', croppedImage);

        // If cropper returns a base64 string directly
        if (typeof croppedImage === 'string') {
          this.isUploading = false;
          this.setProfilePreview(croppedImage);
        } 
        // If cropper returns a File/Blob
        else {
          const reader = new FileReader();
          reader.onload = (e: any) => {
            const base64Result = e.target?.result as string;
            console.log('FileReader Result:', base64Result);
            this.isUploading = false;
            this.setProfilePreview(base64Result);
          };
          reader.readAsDataURL(croppedImage);
        }

      } else {
        this.isUploading = false;
      }
    });
  }
}

private setProfilePreview(image: string) {
  const uploadBox = this.el.nativeElement.querySelector('.upload-box');
  this.renderer.setStyle(uploadBox, 'background-image', `url(${image})`);
  this.profilePic = image;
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
  if (!input.files?.length) return;
  const file = input.files[0];

  const dialog = this.dialog.originalOpen(CropperComponent, { data: { file, cropRatio: 1 } });
  dialog.afterClosed().subscribe((cropped: any) => {
    if (!cropped) return;

    // Cropper could return a Blob or base64 string — handle both
    if (typeof cropped === 'string') {
      this.setProfilePreview(cropped);
      this.profilePic = cropped;
    } else {
      // assume Blob/File
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const dataUrl = e.target.result as string;
        this.setProfilePreview(dataUrl);
        this.profilePic = dataUrl;
      };
      reader.readAsDataURL(cropped);
    }
  });
}




addData(): void {
  this.dataForm.markAllAsTouched();
  if (!this.dataForm.valid) return;

  const formData = new FormData();

  // append all form data except image
  Object.keys(this.dataForm.value).forEach(key => {
    if (key !== 'profilePic') formData.append(key, this.dataForm.value[key] || '-');
  });

  formData.set('businessId', String(this.businessId || 0));
  if (this.data?.id) formData.set('dataId', String(this.data.id));

  // ✅ image handle
  if (this.profilePic) {
    if (this.profilePic.startsWith('data:')) {
      const blob = this.base64ToBlob(this.profilePic);
      formData.append('profilePic', blob, `profile_${Date.now()}.jpg`);
    } else {
      formData.append('profilePicOld', this.profilePic);
    }
  }

  // direct add/update (no mobile check)
  const request$ = this.data?.id
    ? this.dataservice.updateData(formData)
    : this.dataservice.addData(formData);

  this.isUploading = true;
  request$.subscribe({
    next: (res: any) => {
      this.isUploading = false;
      if (res.status) {
        this.toastService.success(this.data?.id ? 'Data updated' : 'Data added');
        this.router.navigate(['/data']);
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


// Helper function (same as your gallery method)
base64ToBlob(base64Data: string): Blob {
  const byteCharacters = atob(base64Data.split(',')[1]);
  const byteArrays = [];

  for (let offset = 0; offset < byteCharacters.length; offset += 1024) {
    const slice = byteCharacters.slice(offset, offset + 1024);
    const byteNumbers = new Array(slice.length);
    for (let i = 0; i < slice.length; i++) byteNumbers[i] = slice.charCodeAt(i);
    byteArrays.push(new Uint8Array(byteNumbers));
  }

  return new Blob(byteArrays, { type: 'image/jpeg' });
}








}
