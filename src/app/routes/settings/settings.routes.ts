import { Routes } from '@angular/router';
import { DepartmentComponent } from './department/department.component';
import { ContactDetailsComponent } from './contact-details/contact-details.component';
import { FooterDetailsComponent } from './footer-details/footer-details.component';
import { InquiryFormComponent } from './inquiry-form/inquiry-form.component';
import { AddLinksComponent } from './add-links/add-links.component';
import { AddContactComponent } from './contact-details/add-contact/add-contact.component';
import { LinkComponent } from './link/link.component';
import { AddVisionMissionComponent } from './add-vision-mission/add-vision-mission.component';
import { VisionMissionComponent } from './vision-mission/vision-mission.component';


export const routes: Routes = [
  { path: 'department', component: DepartmentComponent },
  { path: 'contact-details', component: ContactDetailsComponent },
  { path: 'footer-details', component: FooterDetailsComponent },
  { path: 'inquiry-form', component: InquiryFormComponent },
  { path: 'add-links', component: AddLinksComponent },
  { path: 'add-contact', component: AddContactComponent },
  { path: 'link', component: LinkComponent },
  { path: 'link/:id', component: LinkComponent },
  
  { path: 'add-vision-mission', component: AddVisionMissionComponent },
  { path: 'vision-mission', component: VisionMissionComponent },









];
