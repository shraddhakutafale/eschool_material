import { Routes } from '@angular/router';
import { VoterComponent } from './voter/voter.component';
import { AddVoterComponent } from './add-voter/add-voter.component';
import { ImportsExcelsComponent } from './imports-excels/imports-excels.component';




export const routes: Routes = [
  { path: 'voter', component: VoterComponent },
  {
    path: 'add-voter/:id',
    component: AddVoterComponent
  },
  {
    path: 'add-voter',component: AddVoterComponent
  },
  {
    path: 'imports-excels', component: ImportsExcelsComponent
  }
 
];
