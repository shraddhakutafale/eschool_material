import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StaffAttendanceService {

    // Inject RestService to make API calls
    protected readonly restService = inject(RestService);
  
    // Fetch staff Pagination
    getAllStaffPaging(value: any): Observable<any> {
      return this.restService.post('staffAttendance/getallpaging', value);
    }
  
    // Fetch all staff members
    getAllStaff(): Observable<any> {
      return this.restService.get('staffAttendance/getall');
    }
  
    // Update staff information
    updateStaff(value: any): Observable<any> {
      return this.restService.post('staffAttendance/update', value);
    }
  
    // Delete a lead
    deleteStaff(value: any): Observable<any> {
      return this.restService.post('staffAttendance/delete', value);
    }
  
    // Add a new staff member
    addStaff(value: any): Observable<any> {
      return this.restService.post('staffAttendance/create', value);
    }
}
