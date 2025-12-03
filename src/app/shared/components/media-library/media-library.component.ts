import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '@core';
import { environment } from '@env/environment.prod';
import { BlogService } from 'app/routes/blog/blog.service';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-media-library',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './media-library.component.html',
  styleUrls: ['./media-library.component.scss'] // ✅ corrected
})
export class MediaLibraryComponent  {
  
 mediaList: any[] = [];
  selectedMedia: any[] = [];
  businessId: number = 0;
  public path: string = environment.uploadUrl;
     @Output() mediaSelected = new EventEmitter<string[]>();
private readonly blogService = inject(BlogService);
private readonly authService = inject(AuthService);
private readonly toastService = inject(ToastrService);
  @Output() close = new EventEmitter<void>();


 ngOnInit() {
  this.authService.user().subscribe((user) => {
    this.businessId = user?.businessId || 0;
    this.loadMedia(); // load media for the business
  });
}

  loadMedia() {
    this.blogService.getAllMedia().subscribe({
      next: (res: any) => {
        if (res.status && res.data) {
          this.mediaList = res.data.filter((item: any) => item.isActive === '1' && item.isDeleted === '0');
        }
      },
      error: () => this.toastService.error('Failed to load media')
    });
  }

  selectMedia(media: any): void {
    console.log('Selected media:', media);
    // TODO: emit selected media to parent
  }
  
toggleSelection(media: any) {
  const index = this.selectedMedia.findIndex(m => m.mediaId === media.mediaId);
  if (index > -1) {
    this.selectedMedia.splice(index, 1);
  } else {
    this.selectedMedia.push(media);
  }
}

isSelected(media: any): boolean {
  return this.selectedMedia.some(m => m.mediaId === media.mediaId);
}

closePanel() {
  this.selectedMedia = [];
}
  closePopup() {
    this.close.emit();  
  }
  confirmSelection() {
    const urls = this.selectedMedia.map((m) => this.path + m.mediaUrl);
    this.mediaSelected.emit(urls);
  }

}
