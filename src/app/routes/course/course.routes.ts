import { Routes } from '@angular/router';

import { CourseListComponent } from './course-list/course-list.component';
import { ShiftListComponent } from './shift-list/shift-list.component';
import { SubjectListComponent } from './subject-list/subject-list.component';
import { FeeListComponent } from './fee-list/fee-list.component';
import { AddCourseComponent } from './add-course/add-course.component';
import { AddFeesComponent } from './add-fees/add-fees.component';
import { AddBatchesComponent } from './add-batches/add-batches.component';
import { AddSubjectsComponent } from './add-subjects/add-subjects.component';
import { AddShiftComponent } from './add-shift/add-shift.component';
import { AddCourseGroupComponent } from './add-course-group/add-course-group.component';
import { CourseGroupListComponent } from './course-group-list/course-group-list.component';

export const routes: Routes = [
  { path: 'course-list', component: CourseListComponent },
  { path: 'subject-list', component: SubjectListComponent },
  { path: 'shift-list', component: ShiftListComponent },
  { path: 'fee-list', component: FeeListComponent },
  { path: 'add-fees', component: AddFeesComponent },
  { path: 'add-shift', component: AddShiftComponent },

  { path: 'add-batches', component: AddBatchesComponent },
  { path: 'add-subjects', component: AddSubjectsComponent },
  { path: 'add-course', component: AddCourseComponent },
  { path: 'add-course/:id', component: AddCourseComponent},

  { path: 'add-course-group', component: AddCourseGroupComponent },
  { path: 'course-group-list', component: CourseGroupListComponent },
  { path: 'add-course-group/:id', component: AddCourseGroupComponent },



];
