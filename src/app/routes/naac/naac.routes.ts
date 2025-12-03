import { Routes } from '@angular/router';
import { IqacComponent } from './iqac/iqac.component';
import { AccreditationComponent } from './accreditation/accreditation.component';
import { PoliciesComponent } from './policies/policies.component';
import { CurriculumComponent } from './curriculum/curriculum.component';
import { StudentsComponent } from './students/students.component';


export const routes: Routes = [
  { path: 'iqac', component: IqacComponent },
  { path: 'accreditation', component: AccreditationComponent },
  { path: 'policies', component: PoliciesComponent },
  { path: 'curriculum', component: CurriculumComponent },
  { path: 'students', component: StudentsComponent },

];
