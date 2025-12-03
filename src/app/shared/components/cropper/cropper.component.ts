import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { MtxDialog, MtxDialogModule } from '@ng-matero/extensions/dialog';
import { ImageCroppedEvent, ImageCropperComponent, LoadedImage } from 'ngx-image-cropper';

@Component({
  selector: 'app-cropper',
  standalone: true,
  imports: [
    MtxDialogModule,
    MatDialogModule,
    MatButtonModule,
    ImageCropperComponent,
  ],
  templateUrl: './cropper.component.html',
  styleUrls: ['./cropper.component.scss']
})
export class CropperComponent{

  private readonly sanitizer = inject(DomSanitizer);
  private readonly dialogRef = inject(MatDialogRef<CropperComponent>);
  private dialog = inject(MtxDialog);
  imageChangedEvent: Event | null = null;
  croppedImage: any;
  // cropRatio: number = 1;
  private data = inject(MAT_DIALOG_DATA);

  constructor() {
    console.log(this.data);
    if(this.data) {
      this.imageChangedEvent = this.data.event;
      this.imageCropped(this.data.event);
      // this.cropRatio = this.data.cropRatio;
    }
  }

  imageCropped(event: ImageCroppedEvent) {
    this.croppedImage = event.blob;
    // event.blob can be used to upload the cropped image
  }
  imageLoaded(image: LoadedImage) {
      // show cropper
  }
  cropperReady() {
      // cropper ready
  }
  loadImageFailed() {
      // show message
  }

  onClose(){
      this.dialogRef.close(); 
  }

  cropSelected(){
    this.dialogRef.close(this.croppedImage);
  }
}
