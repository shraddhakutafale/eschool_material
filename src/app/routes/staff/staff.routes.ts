import { Routes } from '@angular/router';
import { StaffListComponent } from './staff-list/staff-list.component';
import { AddStaffComponent } from './add-staff/add-staff.component';
import { StaffAttendanceComponent } from './staff-attendance/staff-attendance.component';


export const routes: Routes = [
  { path: 'staff-list', component: StaffListComponent },
  { path: 'add-staff', component: AddStaffComponent },
  { path: 'add-staff/:id', component: AddStaffComponent },
  { path: 'staff-attendance', component: StaffAttendanceComponent },

];
