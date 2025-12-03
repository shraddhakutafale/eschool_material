import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LeadService {

  protected readonly restService = inject(RestService);

  // Fetch staff Pagination
  getAllLeadPaging(value: any): Observable<any> {
    return this.restService.post('lead/getallpaging', value);
  }

  // Fetch all staff members
  getAllLead(): Observable<any> {
    return this.restService.get('lead/getall');
  }

  // Add a new lead
  addLead(value: any): Observable<any> {
    return this.restService.post('lead/create', value);
  }

  // Update an existing lead
  updateLead(value: any): Observable<any> {
    return this.restService.post('lead/update', value);
  }

  // Delete a lead
  deleteLead(value: any): Observable<any> {
    return this.restService.post('lead/delete', value);
  }

  // Fetch lead sources
  getAllLeadSource(): Observable<any> {
    return this.restService.get('lead/getallleadsource');
  }

    // Fetch lead sources
  getAllLeadSourceValue(): Observable<any> {
    return this.restService.get('lead/getallleadsourcevalue');
  }

  // Fetch lead interests
  getAllLeadInterest(): Observable<any> {
    return this.restService.get('lead/getallleadinterest');
  }

  getAllItemByItemTypeId(value: any): Observable<any> {
    return this.restService.get('item/getItemByItemTypeId/' + value);
  }
}
