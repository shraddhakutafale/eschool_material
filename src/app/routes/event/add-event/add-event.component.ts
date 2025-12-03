import { CommonModule } from '@angular/common';
import { Component, ElementRef, Renderer2, AfterViewInit, inject, ViewChild, Inject } from '@angular/core';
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

import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '@env/environment';
import { EventService } from '../event.service';
import { QuillModule } from 'ngx-quill';
import { QuillEditorComponent } from '@shared/components/quill-editor/quill-editor.component';
import { MatTabsModule } from '@angular/material/tabs';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';
import { LoadingSpinnerComponent } from '@shared/loading-spinner/loading-spinner.component';
import { finalize } from 'rxjs/operators'; 


@Component({
  selector: 'app-add-event',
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
    QuillModule,
    QuillEditorComponent,

    MatTabsModule,
    MatAutocompleteModule,
     LoadingSpinnerComponent
],
  templateUrl: './add-event.component.html',
  styleUrls: ['./add-event.component.scss']
})
export class AddEventComponent implements AfterViewInit {

  private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly businessContext = inject(BusinessContextService);

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  profilePic: string | null = null;
  private readonly eventService= inject(EventService);
  event: any = {};
  eventId: string | null = null;
  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  imageChangedEvent: Event | null = null;
  croppedImage = '';
   isUploading = false; 
  businessId: number = 0;
  businessSub!: Subscription;
  eventForm: FormGroup<any>;
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  @Inject(MAT_DIALOG_DATA) public data: any;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
    private readonly authService = inject(AuthService);

  public path: string = environment.uploadUrl;



  constructor() {
        this.eventForm = this.fb.group({
          eventId: [this.event.eventId],
          eventName: ['', [Validators.required]],
          eventDesc: [''],
          venue: ['', [Validators.required]],
          startDate: ['', [Validators.required]],
          endDate: [''],
          startTime: [''],
          endTime: [''],
          profilePic: [null],  // For Profile image
          businessId: [''],
        });

    const event = history.state.event;

      // Check if the staff is available in the state
      if (event) {
        console.log('Editing staff with data:', event);
        this.setExistingImage(this.path + event.profilePic);

        this.event = event;  // Assign the passed staff data
        this.createForm(event);  // Pass the staff to pre-fill the form
      } else {
        console.log('Creating a new event');
        this.createForm();  // Empty form for creating a new staff
      }


    }

    ngOnInit(): void {
  const event = history.state.event;
  if (event) {
    this.event = event;
    this.createForm(event);
    if (event.profilePic) {
      this.setExistingImage(this.path + event.profilePic);
    }
  } else {
    this.createForm();
  }
}


   createForm(event: any = {}): void {
  this.eventForm = this.fb.group({
    eventId: [event.eventId || null],
    eventName: [event.eventName || '', [Validators.required]],
    eventDesc: [event.eventDesc || ''],
    venue: [event.venue || '', [Validators.required]],
    startDate: [event.startDate || '', [Validators.required]],
    endDate: [event.endDate || ''],
     startTime: [this.formatTime(event.startTime) || ''],
    endTime: [this.formatTime(event.endTime) || ''],
    profilePic: [event.profilePic || null],
    businessId: [event.businessId || this.businessId]
  });
}


  ngAfterViewInit(): void {
        this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;


    const buttons = this.el.nativeElement.querySelectorAll('.size-btn');

    buttons.forEach((button: HTMLElement) => {
      this.renderer.listen(button, 'click', () => {
        // Remove 'active' class from all buttons
        buttons.forEach((btn: HTMLElement) => this.renderer.removeClass(btn, 'active'));

        // Add 'active' class to the clicked button
        this.renderer.addClass(button, 'active');
            });
      });
    });
  }

private formatTime(time: string | null | undefined): string | null {
  if (!time) return null;
  if (time.includes(':')) return time; // already valid format
  // if "15" → return "15:00"
  return `${time.padStart(2, '0')}:00`;
}

  onFileChange(event: any) {
  const file = event?.target?.files?.[0];
  if (!file) return;

  // show spinner while cropping / reading file
  this.isUploading = true;

  const dialog = this.dialog.originalOpen(CropperComponent, {
    data: { event: event, cropRatio: 1 },
  });

  dialog.afterClosed().subscribe({
    next: (result: any) => {
      if (result) {
        // If cropper returns a base64 data URL string, set directly:
        if (typeof result === 'string' && result.startsWith('data:')) {
          const uploadBox = this.el.nativeElement.querySelector('.upload-box');
          this.renderer.setStyle(uploadBox, 'background-image', `url(${result})`);
          this.profilePic = result;
          this.isUploading = false;
          return;
        }

        // Otherwise use FileReader (in case result is a File/Blob)
        const reader = new FileReader();
        reader.onload = (e: any) => {
          const dataUrl = e.target?.result as string;
          const uploadBox = this.el.nativeElement.querySelector('.upload-box');
          this.renderer.setStyle(uploadBox, 'background-image', `url(${dataUrl})`);
          this.profilePic = dataUrl;
          this.isUploading = false;
        };
        reader.onerror = () => {
          console.error('FileReader failed');
          this.isUploading = false;
        };
        reader.readAsDataURL(result);
      } else {
        // dialog closed without result
        this.isUploading = false;
      }
    },
    error: () => { this.isUploading = false; }
  });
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



 addEvent(): void {
  this.eventForm.markAllAsTouched();
  if (this.eventForm.invalid) return;

  const formValue = this.eventForm.value;
  const formData = new FormData();
  Object.keys(formValue).forEach(key => {
    if (formValue[key] !== undefined && formValue[key] !== null) {
      formData.append(key, formValue[key]);
    }
  });

  formData.append('businessId', this.businessId.toString());
  formData.append('itemTypeId', '2');

  if (this.profilePic) {
    const profilePicBlob = this.base64ToBlob(this.profilePic);
    formData.append('profilePic', profilePicBlob, 'cover_image.jpg');
  }

  this.isUploading = true; // show spinner during http operation

  const request$ = formValue.eventId
    ? this.eventService.updateEvent(formData)
    : this.eventService.addEvent(formData);

  request$.pipe(
    finalize(() => { this.isUploading = false; })
  ).subscribe(res => {
    if (res.status) {
      this.toastService.success(
        formValue.eventId ? 'Event updated successfully' : 'Event added successfully'
      );
      this.router.navigate(['/event/event-list']);
    } else {
      this.toastService.error(res.message || 'Operation failed');
    }
  }, err => {
    this.toastService.error('Request failed');
    // isUploading reset by finalize
  });
}




}
