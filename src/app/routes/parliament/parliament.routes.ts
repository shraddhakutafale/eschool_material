import { Routes } from '@angular/router';
import { ParliamentComponent } from './parliament/parliament.component';
import { AddParliamentComponent } from './add-parliament/add-parliament.component';


export const routes: Routes = [
  { path: 'parliament', component: ParliamentComponent },
  {
    path: 'add-parliament',
    component: AddParliamentComponent,
  },
{ path: 'add-parliament/:id', component: AddParliamentComponent }, 
];
