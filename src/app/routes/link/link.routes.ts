import { Routes } from '@angular/router';
import { LinkListComponent } from './link-list/link-list.component';
import { AddLinkComponent } from './add-link/add-link.component';



export const routes: Routes = [
  { path: 'link-list', component: LinkListComponent },
  { path: 'add-link', component: AddLinkComponent },

];
