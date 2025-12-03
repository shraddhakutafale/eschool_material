import { Routes } from '@angular/router';
import { CandidateComponent } from './candidate/candidate.component';
import { AddCandidateComponent } from './add-candidate/add-candidate.component';
import { ViewCandidateComponent } from './view-candidate/view-candidate.component';
import { ProfessionalInfoComponent } from './professional-info/professional-info.component';
import { FamilyDetailsComponent } from './family-details/family-details.component';
import { PartnersPreferenceComponent } from './partners-preference/partners-preference.component';


export const routes: Routes = [
  { path: 'candidate', component:  CandidateComponent  },
  {
    path:'add-candidate/:id',
    component: AddCandidateComponent
  },
  {
    path:'add-candidate',
    component: AddCandidateComponent
  },
  {
    path:'partners-preference',
    component: PartnersPreferenceComponent
  },


   {
    path:'family-details',
    component: FamilyDetailsComponent
  },

  
   {
    path:'professional-info',
    component: ProfessionalInfoComponent
  },


  {
    path:'view-candidate',
    component: ViewCandidateComponent

  },
  

  { path: '**', redirectTo: 'candidate' }




];
