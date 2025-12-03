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
import { QuillModule } from 'ngx-quill';
import { QuillEditorComponent } from '@shared/components/quill-editor/quill-editor.component';
import { MatTabsModule } from '@angular/material/tabs';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { PortfolioService } from '../portfolio.service';
import { BusinessContextService } from 'app/routes/business-context.service';
import { Subscription } from 'rxjs';
import { AuthService } from '@core';
import { LoadingSpinnerComponent } from '@shared/loading-spinner/loading-spinner.component';


@Component({
  selector: 'app-add-portfolio',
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
  templateUrl: './add-portfolio.component.html',
  styleUrls: ['./add-portfolio.component.scss']
})
export class AddPortfolioComponent implements AfterViewInit {

  private dialog = inject(MtxDialog);
  private readonly sanitizer = inject(DomSanitizer);
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  profilePic: string | null = null;
  private readonly portfolioService= inject(PortfolioService);
  private readonly authService = inject(AuthService);

  portfolio: any = {};
  businessId: number = 0;
  businessSub!: Subscription;
  portfolioId: string | null = null;
  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  croppedImage = '';
  portfolioForm: FormGroup<any>;
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  @Inject(MAT_DIALOG_DATA) public data: any;
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  public path: string = environment.uploadUrl;
  isUploading = false;



  constructor() {
        this.portfolioForm = this.fb.group({
          portfolioId: [this. portfolio. portfolioId],
          category: ['', [Validators.required]],
          projectName: ['', [Validators.required]],
          description: [''],
          profilePic: [null],  // For Profile image
          businessId: [''],
        });

    const portfolio = history.state.portfolio;

      // Check if the staff is available in the state
      if (portfolio) {
        console.log('Editing staff with data:', portfolio);
        this.setExistingImage(this.path + portfolio.profilePic);

        this.portfolio = portfolio;  // Assign the passed staff data
        this.createForm(portfolio);  // Pass the staff to pre-fill the form
      } else {
        console.log('Creating a new portfolio');
        this.createForm();  // Empty form for creating a new staff
      }


    }

    createForm(portfolio: any = {}): void {
      this.portfolioForm = this.fb.group({
        portfolioId: [portfolio.portfolioId],
        category: [portfolio.category, [Validators.required]],
        projectName: [portfolio.projectName, [Validators.required]],
        description: [portfolio.description],
        profilePic: [portfolio.profilePic],
        businessId: [portfolio.businessId],

      });
    }


  ngAfterViewInit(): void {
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
    });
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

 onFileChange(event: any) {
  const file = event.target.files[0];

  if (file) {
    this.isUploading = true;

    const dialog = this.dialog.originalOpen(CropperComponent, {
      data: { event: event, cropRatio: 1 },
    });

    dialog.afterClosed().subscribe((cropped: any) => {
      if (cropped) {
        console.log('Cropped output:', cropped);

        // If cropper already returns base64 string
        if (typeof cropped === 'string') {
          this.setPreview(cropped);
        } 
        // If cropper returns a File/Blob
        else {
          const reader = new FileReader();
          reader.onload = (e: any) => {
            const base64 = e.target?.result as string;
            console.log('FileReader Result:', base64);
            this.setPreview(base64);
          };
          reader.readAsDataURL(cropped);
        }
      } else {
        this.isUploading = false;
      }
    });
  }
}

private setPreview(image: string) {
  const uploadBox = this.el.nativeElement.querySelector('.upload-box');
  this.renderer.setStyle(uploadBox, 'background-image', `url(${image})`);
  this.profilePic = image;
  this.isUploading = false;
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



  addPortfolio(): void {
    this.portfolioForm.markAllAsTouched();
    if (this.portfolioForm.valid) {
      const formData = new FormData();

      // Append all form data (other service details)
      for (const key in this.portfolioForm.value) {
        if (Object.prototype.hasOwnProperty.call(this.portfolioForm.value, key)) {
          formData.append(key, this.portfolioForm.value[key]);
        }
      }
      formData.append('itemTypeId', '2');

      // Convert and append the Profile image (base64 to Blob)
      if (this. profilePic) {
        const profilePicBlob = this.base64ToBlob(this.profilePic);
        formData.append('profilePic', profilePicBlob, 'cover_image.jpg'); // Append as binary data
      }



      // Check if serviceId exists to decide whether to update or add
      if (this.portfolioForm.value.portfolioId) {
        // Update existing service
        formData.append('businessId', this.businessId.toString());
        this.portfolioService.updatePortfolio(formData).subscribe((res) => {
          if (res.status) {
            this.toastService.success('portfolio updated successfully');
            this.router.navigate(['/portfolio/portfolio-list']); // Redirect after success
          } else {
            this.toastService.error('portfolio not updated');
          }
        });
      } else {
        formData.append('businessId', this.businessId.toString());
        this.portfolioService.addPortfolio(formData).subscribe((res) => {
          if (res.status) {
            this.toastService.success('portfolio added successfully');
            this.router.navigate(['/portfolio/portfolio-list']); // Redirect after success

          } else {
            this.toastService.error('portfolio not added');
          }
        });
      }
    } else {
      console.log('Form is invalid');
    }
  }


}
