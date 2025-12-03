import { Routes } from '@angular/router';
import { listBusinessComponent } from './list-business/list-business.component';
import { AddBusinessComponent } from './add-business/add-business.component';
import { BusinessListComponent } from './business-list/business-list.component';
import { BusinessCategoryListComponent } from './business-category-list/business-category-list.component';


export const routes: Routes = [
  { path: 'list-business', component: listBusinessComponent },
  { path: 'add-business', component: AddBusinessComponent },
  { path: 'business-list', component: BusinessListComponent },
  { path: 'business-category-list', component: BusinessCategoryListComponent },
];
