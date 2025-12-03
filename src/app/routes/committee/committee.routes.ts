import { Routes } from '@angular/router';
import { CommitteeListComponent } from './committee-list/committee-list.component';
import { AddCommitteeComponent } from './add-committee/add-committee.component';
import { ViewCommitteeComponent } from './view-committee/view-committee.component';



export const routes: Routes = [
  { path: 'list', component: CommitteeListComponent },
  { path: 'add-committee', component: AddCommitteeComponent },
  { path: 'add-committee/:id', component: AddCommitteeComponent},
  { path: 'view-committee', component: ViewCommitteeComponent },
  
  
    
];
