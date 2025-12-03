import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { WebsiteService } from '../website.service';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { AuthService } from '@core';
import { Subscription } from 'rxjs';
import { environment } from '@env/environment';

@Component({
  selector: 'app-logo-banner',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    RouterModule,
    MatCardModule,
  ],
  templateUrl: './logo-banner.component.html',
  styleUrls: ['./logo-banner.component.scss']  
})
export class LogoBannerComponent implements OnInit {

  logoForm!: FormGroup;
  logoFile!: File | null;
  bannerFiles: File[] = [];
  logoPreview: string | null = null;
  bannerPreviews: string[] = [];
  businessId = 0;
  businessSub!: Subscription;

  private readonly websiteservice = inject(WebsiteService);
  private readonly toastservice = inject(ToastrService);
  private readonly fb = inject(FormBuilder);
  private authService = inject(AuthService);

ngOnInit(): void {
  this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
    if (this.businessId) {
      this.loadLogoBanner();
    }
  });

  this.logoForm = this.fb.group({
    logo: [''],
  });
}

loadLogoBanner() {
  this.websiteservice.getLogoBanner(this.businessId).subscribe((res: any) => {
    if (res.status && res.data) {
      const data = res.data;

      this.logoPreview = data.logo ? `${environment.uploadUrl}/${data.logo}` : null;
      this.logoForm.patchValue({ logo: data.logo });

  
    
    }
  });
}



onFileChange(event: any, type: 'logo' ) {
  if (type === 'logo') {
    const file = event.target.files[0];
    this.logoFile = file;
    this.logoForm.patchValue({ logo: file?.name });

    if (file) {
      const reader = new FileReader();
      reader.onload = e => this.logoPreview = reader.result as string;
      reader.readAsDataURL(file);
    }
  } else {
    const files = Array.from(event.target.files) as File[];
    this.bannerFiles = files;
    this.logoForm.patchValue({ banners: files.map(f => f.name) });

    this.bannerPreviews = files.map((_, i) => `Banner ${i + 1}`);
  }
}

onUpload(): void {
  if (!this.logoForm) return;

  const formData = new FormData();

  if (this.logoFile) {
    formData.append('logo', this.logoFile, this.logoFile.name);
  }

 
  formData.append('businessId', (this.businessId || 0).toString());

  this.websiteservice.uploadLogo(formData).subscribe({
    next: (res: any) => {
      if (res.status) {
        this.toastservice.success('Logo/Banner uploaded successfully!', 'Success');
        this.loadLogoBanner(); 
      } else {
        this.toastservice.error(res.message || 'Failed to upload', 'Error');
      }
    },
    error: (err) => {
      console.error('Upload error:', err);
      this.toastservice.error('Server error while uploading', 'Error');
    }
  });
}
}
