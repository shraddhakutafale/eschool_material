import { TestimonialListComponent } from './testimonial-list/testimonial-list.component';
import { AddTestimonialComponent } from './add-testimonial/add-testimonial.component';
import { Routes } from '@angular/router';
import { ViewTestimonialComponent } from './view-testimonial/view-testimonial.component';


export const routes: Routes = [
  { path: 'testimonial-list', component: TestimonialListComponent },
  { path: 'add-testimonial', component: AddTestimonialComponent },
  { path: 'view-testimonial', component: ViewTestimonialComponent },


  { path: 'add-testimonial/:id', component: AddTestimonialComponent },

];
