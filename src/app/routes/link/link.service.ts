import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service'; // Assuming this is the path
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LinkService {

  // Inject RestService to make API calls
  protected readonly restService = inject(RestService);

  // Fetch link Pagination
  getAllLinkPaging(value: any): Observable<any> {
    return this.restService.post('link/getallpaging', value);
  }

  // Fetch all staff members
  getAllLink(): Observable<any> {
    return this.restService.get('link/getall');
  }

  // Update Link information
  updateLink(value: any): Observable<any> {
    return this.restService.post('link/update', value);
  }

  // Delete a lead
  deleteLink(value: any): Observable<any> {
    return this.restService.post('link/delete', value);
  }

  // Add a new staff member
  addLink(value: any): Observable<any> {
    return this.restService.post('link/create', value);
  }
}
