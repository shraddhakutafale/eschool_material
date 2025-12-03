import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service'; // Assuming this is the path
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StaffService {

  // Inject RestService to make API calls
  protected readonly restService = inject(RestService);

  // Fetch staff Pagination
  getAllStaffPaging(value: any): Observable<any> {
    return this.restService.post('staff/getallpaging', value);
  }

  // Fetch all staff members
  getAllStaff(): Observable<any> {
    return this.restService.get('staff/getall');
  }

  // Update staff information
  updateStaff(value: any): Observable<any> {
    return this.restService.post('staff/update', value);
  }

  // Delete a lead
  deleteStaff(value: any): Observable<any> {
    return this.restService.post('staff/delete', value);
  }

  // Add a new staff member
  addStaff(value: any): Observable<any> {
    return this.restService.post('staff/create', value);
  }


  
  addType(value: any): Observable<any> {
    return this.restService.post('staff/createtype', value);
  }

   getAllType(): Observable<any> {
    return this.restService.get('staff/getalltype');
  }

}
