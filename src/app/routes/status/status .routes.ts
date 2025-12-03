import { Routes } from '@angular/router';
import { StatusComponent } from './status/status.component';
import { AddStatusComponent } from './add-status/add-status.component';



export const routes: Routes = [
  { path: 'status', component: StatusComponent },
  { path: 'add-status', component: AddStatusComponent },
  { path: 'add-status/:id', component: AddStatusComponent }

  // { path: 'add-staff', component: AddStaffComponent },
  // { path: 'add-staff/:id', component: AddStaffComponent },
  // { path: 'staff-attendance', component: StaffAttendanceComponent },

];
