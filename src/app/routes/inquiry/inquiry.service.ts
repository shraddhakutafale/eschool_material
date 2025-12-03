import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InquiryService {

 // Inject RestService to make API calls
  protected readonly restService = inject(RestService);

  getAllInquiryPaging(value: any): Observable<any> {
    return this.restService.post('inquiry/getallpaging', value);
  }

  getAllInquiry(): Observable<any> {
    return this.restService.get('inquiry/getall');
  }

  updateInquiry(value: any): Observable<any> {
    return this.restService.post('inquiry/update', value);
  }

  deleteInquiry(value: any): Observable<any> {
    return this.restService.post('inquiry/delete', value);
  }

  addInquiry(value: any): Observable<any> {
    return this.restService.post('inquiry/create', value);
  }


  }
