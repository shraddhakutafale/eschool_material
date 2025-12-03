import { Routes } from '@angular/router';
import { MediaGalleryComponent } from './gallery/gallery.component';
import { AddGalleryComponent } from './gallery/add-gallery/add-gallery.component';
import { ViewGalleryComponent } from './gallery/view-gallery/view-gallery.component';

export const routes: Routes = [
  { path: 'gallery', component: MediaGalleryComponent },
    { path: 'add-gallery', component: AddGalleryComponent },
    { path: 'view-gallery', component: ViewGalleryComponent },
      { path: 'add-gallery/:id', component: AddGalleryComponent },

      { path: '**', redirectTo: 'gallery' }

];
