import { Component, EventEmitter, inject, Output } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { MatTab, MatTabGroup } from "@angular/material/tabs";
import { AuthService } from '@core';
import { environment } from '@env/environment';
import { MediaLibraryComponent } from "@shared/components/media-library/media-library.component";
import { BlogService } from 'app/routes/blog/blog.service';
import { ToastrService } from 'ngx-toastr';
import { ServiceService } from '../../service.service';
import { MtxDialog } from '@ng-matero/extensions/dialog';

@Component({
  selector: 'app-media-modal',
  imports: [MatTab, MediaLibraryComponent, MatTabGroup],
  templateUrl: './media-modal.component.html',
  styleUrl: './media-modal.component.scss'
})
export class MediaModalComponent {
    mediaLibrary: any[] = []; 
    selectedMedia: any[] = [];
    private readonly serviceService = inject(ServiceService);
    private readonly authService = inject(AuthService);
    private readonly toastService = inject(ToastrService);
    constructor(private dialogRef: MatDialogRef<MediaModalComponent>) {}
    
@Output() mediaSelected = new EventEmitter<string[]>();



    businessId: number = 0;

  ngOnInit() {
    this.authService.user().subscribe((user) => {
      this.businessId = user?.businessId || 0;
      this.loadMedia(); 
    });
  }

  loadMedia() {
    this.serviceService.getAllMedia().subscribe({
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

      this.serviceService.addMedia(formData).subscribe({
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
    this.dialogRef.close();
  }
  onMediaSelected(media: any) {
    console.log('Selected Media:', media);
  }
confirmSelection(urls: string[]): void {
  this.mediaSelected.emit(urls);   // ✅ bubble up to text-editor
}
}
