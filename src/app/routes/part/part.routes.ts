import { Routes } from '@angular/router';
import { PartComponent } from './part/part.component';
import { AddPartComponent } from './add-part/add-part.component';



export const routes: Routes = [
  { path: 'part', component: PartComponent },
  {
    path: 'add-part',
    component: AddPartComponent,
  },
{ path: 'add-part/:id', component: AddPartComponent }, 
];
