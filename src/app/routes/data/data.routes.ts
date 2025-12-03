import { Routes } from '@angular/router';
import { DataComponent } from './data/data.component';
import { AddDataComponent } from './add-data/add-data.component';
import { ViewDataComponent } from './view-data/view-data.component';




export const routes: Routes = [
  { path: 'data', component: DataComponent },
  { path: 'add-data', component: AddDataComponent }, // create
  { path: 'add-data/:id', component: AddDataComponent }, // edit
  { path: 'view-data', component: ViewDataComponent },
  

  { path: '**', redirectTo: 'data' }




];
