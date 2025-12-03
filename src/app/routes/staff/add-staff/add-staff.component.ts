import { CommonModule } from '@angular/common';
import { Component, ElementRef, Renderer2, AfterViewInit, inject, ViewChild, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { CropperComponent } from '@shared';
import { AddItemCategoryComponent } from 'app/routes/inventory/add-item-category/add-item-category.component';
import { environment } from '@env/environment';
import { ToastrService } from 'ngx-toastr';
import { InventoryService } from 'app/routes/inventory/inventory.service';
import { ActivatedRoute, Router } from '@angular/router';
import { StaffService } from '../staff.service';
import { Subscription } from 'rxjs';
import { BusinessContextService } from 'app/routes/business-context.service';
import { AuthService } from '@core';
import { MenuTypeComponent } from '../menu-type/menu-type.component';
import { SettingsService } from 'app/routes/settings/settings.service';
import { AddDepartmentComponent } from 'app/routes/settings/add-department/add-department.component';
import { LoadingSpinnerComponent } from '@shared/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-add-staff',
  standalone: true,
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
  templateUrl: './add-staff.component.html',
  styleUrls: ['./add-staff.component.scss']
})
export class AddStaffComponent implements AfterViewInit, OnInit {

  private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  staffImages: any[] = [];
  profilePic: string | null = null;
  private readonly staffService= inject(StaffService);
  private readonly settingsservice = inject(SettingsService);
  private readonly inventoryService= inject(InventoryService);
  private readonly businessContext = inject(BusinessContextService);
  private readonly authService = inject(AuthService);
    

  staff: any = {};
  isLoading = true;
  departments: any[] = [];
  itemId: string | null = null;
  typeList: { title: string; [key: string]: any }[] = [];

  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  imageChangedEvent: Event | null = null;
  croppedImage = '';
  units : any[] = [];
  itemCategories : any[] = [];
  businessId: number = 0;
  businessSub!: Subscription;
  staffForm: FormGroup<any>;
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  @Inject(MAT_DIALOG_DATA) public data: any;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  public path: string = environment.uploadUrl;
  isUploading = false;
  resumeFile: File | null = null;
  resumeFileName: string = ''; 




  constructor() {
        this.staffForm = this.fb.group({
        staffId: [''],
        empName: ['', [Validators.required]],
        empCategory: ['', [Validators.required]],
        empCode: ['', [Validators.required]],
        email: [''],
        qualification: [''],
        aadharNumber: [''],
        photoUrl: [''],
        resumeUrl: [''],
        linkedinUrl: [''],
        virtualCardUrl: [''],
        panNumber: [''],
        uanNumber: [''],
        ipNumber: [''],
        fatherName: [''],
        empSal: [''],
        empDoj: [''],
        empDol: [''],
        profilePic: [null],
        type: [''], 
        department: ['' ,[Validators.required]], 
        businessId: [''],

        });

    const staff = history.state.staff;

      // Check if the staff is available in the state
      if (staff) {
        console.log('Editing staff with data:', staff);
        this.setExistingImage(this.path + staff.profilePic);
        this.staff = staff;  // Assign the passed staff data
        this.createForm(staff);  // Pass the staff to pre-fill the form
      } else {
        console.log('Creating a new staff');
        this.createForm();  // Empty form for creating a new staff
      }


    }
  ngOnInit(): void {
  this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
    this.loadDepartments(); 
    this.loadTypes();


    });  }

createForm(staff: any = {}): void {
  this.staffForm = this.fb.group({
    staffId: [staff.staffId],
    empName: [staff.empName, [Validators.required]],
    empCategory: [staff.empCategory, [Validators.required]],
    empCode: [staff.empCode, [Validators.required]],
    aadharNumber: [staff.aadharNumber],
    photoUrl: [staff.photoUrl],
    resumeUrl: [''], // we'll patch the human-readable filename
    linkedinUrl: [staff.linkedinUrl],
    virtualCardUrl: [staff.virtualCardUrl],
    panNumber: [staff.panNumber],
    uanNumber: [staff.uanNumber],
    ipNumber: [staff.ipNumber],
    fatherName: [staff.fatherName],
    empSal: [staff.empSal],
    empDoj: [staff.empDoj],
    empDol: [staff.empDol],
    profilePic: [staff.profilePic],
    status: [staff.status],
    qualification: [staff.qualification],
    email: [staff.email],
    type: [staff.type],
    department: [staff.department, [Validators.required]],
    businessId: [staff.businessId],
  });

  // --- Patch the resume filename as "A. Sharma.pdf" ---
  if (staff.empName) {
    const nameParts = staff.empName.trim().split(' ');
    let fileName = '';

    if (nameParts.length >= 2) {
      // Use first initial + last name
      fileName = `${nameParts[0].charAt(0).toUpperCase()}. ${nameParts[1]}.pdf`;
    } else {
      // If only one name is present, just use it
      fileName = `${nameParts[0]}.pdf`;
    }

    this.resumeFileName = fileName;
    this.staffForm.patchValue({ resumeUrl: fileName });
  }
}




  ngAfterViewInit(): void {
    const buttons = this.el.nativeElement.querySelectorAll('.size-btn');

    buttons.forEach((button: HTMLElement) => {
      this.renderer.listen(button, 'click', () => {
        // Remove 'active' class from all buttons
        buttons.forEach((btn: HTMLElement) => this.renderer.removeClass(btn, 'active'));

        // Add 'active' class to the clicked button
        this.renderer.addClass(button, 'active');
      });
    });
  }


  patchResumeFileNameFromUrl(url: string) {
  if (url) {
    // Extract the filename from the URL
    const parts = url.split('/');
    const fileNameWithId = parts[parts.length - 1]; // e.g., 1759478778_5e21a800b4cf4a1a0f54.pdf

    // Optional: if you want to remove prefix like numbers/ID
    const nameParts = fileNameWithId.split('_');
    const humanFileName = nameParts.length > 1 ? nameParts[1] : nameParts[0];

    // Patch into your form
    this.staffForm.patchValue({ resumeUrl: humanFileName });

    // Also store locally for display
    this.resumeFileName = humanFileName;

    console.log('Resume filename patched:', humanFileName);
  }
}

 

onResumeUpload(event: any): void {
  const file = event.target.files[0];
  if (file && file.type === 'application/pdf') {
    this.resumeFile = file;
    this.resumeFileName = file.name;

    // Patch form control with file name or keep URL for backend
    this.staffForm.patchValue({ resumeUrl: file.name });

    console.log('Resume selected:', this.resumeFile, 'Filename patched:', this.resumeFileName);
  } else {
    alert('Please select a valid PDF file.');
    event.target.value = '';
    this.resumeFile = null;
    this.resumeFileName = '';
    this.staffForm.patchValue({ resumeUrl: '' });
  }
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
    // const file = event.target.files[0];
    if (input.files && input.files.length > 0) {
          const file = input.files[0];
    if (file) {
      const dialog = this.dialog.originalOpen(CropperComponent, {
        data: event,
      });
      dialog.afterClosed().subscribe((result:any) => {
        if (result) {
          console.log(result);
          const reader = new FileReader();
          reader.onload = (e: any) => {
            // Create Object URL
            const result = e.target?.result as string;
            this.staffImages.push(result);  // Add the selected image to the arra

          };

          reader.readAsDataURL(result);
        }
      });

    }
  }
  }



base64ToBlob(base64Data: string): Blob {
  const byteCharacters = atob(base64Data.split(',')[1]); // Decode the base64 string
  const byteArrays = [];

  for (let offset = 0; offset < byteCharacters.length; offset += 1024) {
    const slice = byteCharacters.slice(offset, offset + 1024);
    const byteNumbers = new Array(slice.length);

    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    byteArrays.push(byteArray);
  }

  return new Blob(byteArrays, { type: 'image/jpeg' }); // Return as a Blob object (or change MIME type as needed)
}

addStaff(): void {
  this.staffForm.markAllAsTouched();
  if (!this.staffForm.valid) {
    console.log('Form is invalid');
    return;
  }

  const formData = new FormData();

  // Append all form fields that have values
  Object.keys(this.staffForm.value).forEach(key => {
    const value = this.staffForm.value[key];
    if (value !== null && value !== undefined && value !== '') {
      formData.append(key, value);
    }
  });

  // Append resume file if selected
  if (this.resumeFile) {
    const resumeName = this.resumeFile.name.endsWith('.pdf') 
        ? this.resumeFile.name 
        : `${this.resumeFile.name}.pdf`;
    formData.append('resumeFile', this.resumeFile, resumeName);
  }

  // Append profile picture if selected
  if (this.profilePic) {
    const profileBlob = this.base64ToBlob(this.profilePic);
    formData.append('profilePic', profileBlob, 'profile.jpg');
  }

  // Append additional staff images
  this.staffImages.forEach((img, index) => {
    const blob = this.base64ToBlob(img);
    formData.append('images', blob, `staff_image_${index}.jpg`);
  });

  // Add businessId
  formData.set('businessId', this.businessId.toString());

  // Determine add or update
  const request$ = this.staffForm.value.staffId
    ? this.staffService.updateStaff(formData)
    : this.staffService.addStaff(formData);

  request$.subscribe({
    next: (res: any) => {
      if (res.status) {
        this.toastService.success(
          `Staff ${this.staffForm.value.staffId ? 'updated' : 'added'} successfully`
        );
        this.router.navigate(['/staff/staff-list']);
      } else {
        this.toastService.error(
          `Staff ${this.staffForm.value.staffId ? 'update' : 'add'} failed`
        );
      }
    },
    error: (err) => {
      console.error('Error submitting staff form:', err);
      this.toastService.error('An error occurred while submitting the form.');
    }
  });
}





add(value: any = null) {
  const dialogRef = this.dialog.originalOpen(MenuTypeComponent, {
    width: '600px',
    data: value,
  });

  dialogRef.afterClosed().subscribe((result: string | undefined) => {
    if (result) {
    this.loadTypes(); // Reload types after adding new one

    }
  });
}

  
  loadTypes() {
  this.staffService.getAllType().subscribe({
    next: (res: any) => {
      this.typeList = res.data;
    },
    error: (err) => console.error('Error loading types', err)
  });
}



  addDepartment() {
  const dialogRef = this.dialog.originalOpen(AddDepartmentComponent, {
    width: '600px'
  });

  dialogRef.afterClosed().subscribe(result => {
    if (result === 'refresh') {
      this.loadDepartments(); // reloads list
    }
  });
}

 loadDepartments() {
  this.isLoading = true;
  this.settingsservice.getAll().subscribe(res => {
    this.departments = res.data.filter((d: any) => d.businessId == 13);
    this.isLoading = false;
  });
}


}
