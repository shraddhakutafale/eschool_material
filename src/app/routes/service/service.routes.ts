import { Routes } from '@angular/router';

import { AddServiceComponent } from './add-service/add-service.component';
import { ServiceListComponent } from './service-list/service-list.component';
import { AddServiceCategoryComponent } from './add-service-category/add-service-category.component';
import { ServiceCategoryListComponent } from './service-category-list/service-category-list.component';
import { SolutionListComponent } from './solution-list/solution-list.component';
import { MediaModalComponent } from './add-service/media-modal/media-modal.component';




export const routes: Routes = [
  { path: 'add-service', component: AddServiceComponent },
  { path: 'add-service/:id', component: AddServiceComponent},
  { path: 'service-list', component: ServiceListComponent },
  { path: 'solution-list', component: SolutionListComponent },
  { path: 'add-service-category', component: AddServiceCategoryComponent },
  { path: 'service-category-list', component: ServiceCategoryListComponent },
  { path: 'add-service-category/:id', component: AddServiceCategoryComponent },
  { path: 'media-modal', component: MediaModalComponent },




];
