import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TestimonialService {


protected readonly restService = inject(RestService);

// Fetch student Pagination
getAllTestimonialPaging(value: any): Observable<any> {
    return this.restService.post('testimonial/getallpaging', value);
  }

  // Fetch all Student members
  getAllTestimonial(): Observable<any> {
    return this.restService.get('testimonial/getall');
  }

  updateTestimonials(value: any): Observable<any> {
    return this.restService.post('testimonial/update', value);
  }

deleteTestimonial(value: any): Observable<any> {
  return this.restService.post('testimonial/delete', value);
}

  // Add a new staff member
  addTestimonials(value: any): Observable<any> {
    return this.restService.post('testimonial/create', value);
  }
}
