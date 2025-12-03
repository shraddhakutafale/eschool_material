import { Routes } from '@angular/router';
import { LeadListComponent } from './lead-list/lead-list.component';
import { AddLeadComponent } from './add-lead/add-lead.component';
import { ViewLeadComponent } from './view-lead/view-lead.component';


export const routes: Routes = [
  { path: 'lead-list', component: LeadListComponent },
  { path: 'view-lead', component: ViewLeadComponent },
  { path: 'add-lead', component: AddLeadComponent },
  { path: 'add-lead/:id', component: AddLeadComponent },

];
