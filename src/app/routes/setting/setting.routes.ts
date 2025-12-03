import { Routes } from '@angular/router';
import { ListFirebaseComponent } from './list-firebase/list-firebase.component';
import { ListSmsComponent } from './list-sms/list-sms.component';
import { ListSmtpComponent } from './list-smtp/list-smtp.component';



export const routes: Routes = [
  { path: 'firebase-list', component: ListFirebaseComponent },
  { path: 'sms-list', component: ListSmsComponent},
  { path: 'smtp-list', component: ListSmtpComponent}




];
