import { Routes } from '@angular/router';
import { StudentListComponent } from './student-list/student-list.component';
import { ViewStudentComponent } from './view-student/view-student.component';
import { AddStudentComponent } from './add-student/add-student.component';
import { AddStudentAdmissionComponent } from './add-student-admission/add-student-admission.component';
import { PaymentReceiptListComponent } from './payment-receipt-list/payment-receipt-list.component';
import { AddmissionListComponent } from './addmission-list/addmission-list.component';
import { StudentAttendanceComponent } from './student-attendance/student-attendance.component';
import { CertificateComponent } from './certificate/certificate.component';
import { CertificateDialogComponent } from './certificate-dialog/certificate-dialog/certificate-dialog.component';
import { AlumniListComponent } from './alumni-list/alumni-list.component';
import { AddAlumniComponent } from './add-alumni/add-alumni.component';


export const routes: Routes = [
  { path: 'student-list', component: StudentListComponent },
  { path: 'payment-receipt-list', component: PaymentReceiptListComponent },
  { path: 'view-student', component: ViewStudentComponent },
  { path: 'add-student', component: AddStudentComponent },
  { path: 'add-student-admission', component: AddStudentAdmissionComponent },
  { path: 'admission-list', component: AddmissionListComponent },
  { path: 'add-student/:id', component: AddStudentComponent },
  { path: 'student-attendance', component: StudentAttendanceComponent },
  { path: 'certificate', component: CertificateComponent },
  { path: 'certificate-dialog', component: CertificateDialogComponent },
  { path: 'alumni-list', component: AlumniListComponent },
  { path: 'add-alumni', component: AddAlumniComponent },
  { path: 'add-alumni/:id', component: AddAlumniComponent },
  






];
