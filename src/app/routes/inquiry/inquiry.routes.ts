import { Routes } from '@angular/router';
import { InquiryListComponent } from './inquiry-list/inquiry-list.component';
import { AddInquiryComponent } from './add-inquiry/add-inquiry.component';


export const routes: Routes = [


  { path: 'inquiry-list', component: InquiryListComponent },
    { path: 'add-inquiry', component: AddInquiryComponent },
    { path: 'add-inquiry/:id', component: AddInquiryComponent },

];
