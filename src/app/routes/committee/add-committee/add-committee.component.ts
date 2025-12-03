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
import { Subscription } from 'rxjs';
import { CommitteeService } from '../committee.service';

@Component({
  selector: 'app-add-committee',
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
  templateUrl: './add-committee.component.html',
  styleUrl: './add-committee.component.scss'
})
export class AddCommitteeComponent implements AfterViewInit, OnInit {

  private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  staffImages: any[] = [];
  profilePic: string | null = null;
  private readonly staffService= inject(StaffService);
  private readonly settingsservice = inject(SettingsService);
    private readonly committeeservice = inject(CommitteeService);

  private readonly inventoryService= inject(InventoryService);
  private readonly authService = inject(AuthService);
    

  committee: any = {};
  isLoading = true;
  typeList: { title: string; [key: string]: any }[] = [];

  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  imageChangedEvent: Event | null = null;
  croppedImage = '';
  units : any[] = [];
  businessId: number = 0;
  businessSub!: Subscription;
  committeeForm: FormGroup<any>;
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  @Inject(MAT_DIALOG_DATA) public data: any;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  public path: string = environment.uploadUrl;
  isUploading = false;



   constructor() {
  this.committeeForm = this.fb.group({
  committeeId: [null],              
  businessId: [''], 
  committeeType: [''],        
  designation: [''],
  committeeMember: [''], 
  qualification: [''],
  email: [''],
  gender: [''],
  address: [''],              
  wardNo: [''],
  profilePic: [null],                
  committeeMemberDob: [''],           
  phoneNo: [''],
  facebookUrl: [''],
  instaUrl: [''],
  twitterUrl: [''],
 
});


    const committee = history.state.committee;

      if (committee) {
        console.log('Editing staff with data:', committee);
        this.setExistingImage(this.path + committee.profilePic);
        this.committee = committee;  // Assign the passed staff data
        this.createForm(committee);  // Pass the staff to pre-fill the form
      } else {
        console.log('Creating a new staff');
        this.createForm();  // Empty form for creating a new staff
      }


    }

    
  ngOnInit(): void {
  this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;


    });  }

  createForm(committee: any = {}): void {
  this.committeeForm = this.fb.group({
  committeeId: [committee.committeeId || null],
  businessId: [committee.businessId || this.businessId],
  committeeMember: [committee.committeeMember, [Validators.required]],
  committeeType: [committee.committeeType || ''],
  designation: [committee.designation || '' ],
  qualification: [committee.qualification],
  email: [committee.email, [Validators.email]],
  gender: [committee.gender || ''],
  address: [committee.address ],
  wardNo: [committee.wardNo],
  profilePic: [committee.profilePic || null],
  committeeMemberDob: [committee.committeeMemberDob],
  phoneNo: [committee.phoneNo, [Validators.required]],
  facebookUrl: [committee.facebookUrl],
  instaUrl: [committee.instaUrl],
  twitterUrl: [committee.twitterUrl],
  isActive: [committee.isActive ?? 1],
});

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

  resumeFile: File | null = null;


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


 addCommittee(): void {
  this.committeeForm.markAllAsTouched();

  if (this.committeeForm.valid) {
    const formData = new FormData();

    // Append all form fields
    for (const key in this.committeeForm.value) {
      if (Object.prototype.hasOwnProperty.call(this.committeeForm.value, key)) {
        const value = this.committeeForm.value[key] ? this.committeeForm.value[key] : '-';
        formData.append(key, value);
      }
    }

    // Always send businessId
    formData.set('businessId', String(this.businessId || 0));

    // ✅ Handle ProfilePic
if (this.profilePic) {
  if (this.profilePic.startsWith('data:image')) {
    // New upload
    const profilePicBlob = this.base64ToBlob(this.profilePic);
    formData.append('profilePic', profilePicBlob, 'committee_image.jpg');
  } else {
    // Existing image → send only relative path
    let relativePath = this.profilePic.replace(this.path, ''); 
    formData.set('profilePicOld', relativePath);
  }
} else if (this.committeeForm.value.committeeId) {
  // No new upload → preserve old one
  formData.set('profilePicOld', this.committeeForm.value.profilePic || '');
}


    this.isUploading = true;

    // ✅ Call Service
    if (this.committeeForm.value.committeeId) {
      // UPDATE
      this.committeeservice.updateCommittee(formData).subscribe((res) => {
        this.isUploading = false;
        if (res.status) {
          this.toastService.success('Committee updated');
          this.router.navigate(['/committee/list']);
        } else {
          this.toastService.error(res.message || 'Update failed');
        }
      });
    } else {
      // CREATE
      this.committeeservice.addCommittee(formData).subscribe((res) => {
        this.isUploading = false;
        if (res.status) {
          this.toastService.success('Committee added');
          this.router.navigate(['/committee/list']);
        } else {
          this.toastService.error(res.message || 'Add failed');
        }
      });
    }
  } else {
    console.log('Form invalid');
  }
}




  }





 



  

  



