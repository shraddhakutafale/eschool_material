import { Routes } from '@angular/router';
import { SlideListComponent } from './slide-list/slide-list.component';
import { AddSlideComponent } from './add-slide/add-slide.component';


export const routes: Routes = [
  { path: 'slide-list', component: SlideListComponent },
  { path: 'add-slide', component: AddSlideComponent },
  { path: 'add-slide/:id', component: AddSlideComponent },
  { path: '**', redirectTo: 'slide-list' }



];
