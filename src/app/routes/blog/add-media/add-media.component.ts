import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs';
import { MediaLibraryComponent } from '@shared/components/media-library/media-library.component';
import { BlogService } from '../blog.service';
import { AuthService } from '@core';
import { ToastrService } from 'ngx-toastr';
import { environment } from '@env/environment';

@Component({
  selector: 'app-add-media',
  standalone: true,
  imports: [CommonModule, MatTabsModule, MediaLibraryComponent],
  templateUrl: './add-media.component.html',
  styleUrls: ['./add-media.component.scss']
})
export class AddMediaComponent implements OnInit {
  mediaLibrary: any[] = []; 
    selectedMedia: any[] = [];
  private readonly blogService = inject(BlogService);
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastrService);
@Output() mediaSelected = new EventEmitter<string[]>();
 @Output() close = new EventEmitter<void>(); 
    public path: string = environment.uploadUrl;

  businessId: number = 0;

  ngOnInit() {
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
      this.loadMedia(); 
    });
  }

  loadMedia() {
    this.blogService.getAllMedia().subscribe({
      next: (res: any) => {
        if (res.status && res.data) {
          this.mediaLibrary = res.data;
          localStorage.setItem('mediaLibrary', JSON.stringify(this.mediaLibrary));
        }
      },
      error: (err) => {
        console.error('Failed to load media:', err);
        this.toastService.error('Failed to load media');
      }
    });
  }

  onUploadFile(event: any) {
    const file = event.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append('file', file);  
      formData.append('businessId', String(this.businessId || 0));

      this.blogService.addMedia(formData).subscribe({
        next: (res: any) => {
          console.log('Uploaded:', res);
          if (res.status) {
            this.toastService.success('Media uploaded successfully '); 
            this.loadMedia();
          } else {
            this.toastService.error(res.message || 'Upload failed');
          }
        },
        error: (err) => {
          console.error('Upload failed:', err);
          this.toastService.error('Upload failed, please try again ');
        }
      });
    }
  }
closePopup() {
  this.close.emit();
}
  onMediaSelected(media: any) {
    console.log('Selected Media:', media);
  }
confirmSelection(urls: string[]): void {
  this.mediaSelected.emit(urls);   // ✅ bubble up to text-editor
}


}
