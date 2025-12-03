import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ContactService {

 private readonly restService = inject(RestService); 

  // Add a contact
  addContact(value: any): Observable<any> {
    return this.restService.post('contact/create', value);
  }
  getAllContacts(): Observable<any> {
    return this.restService.get('contact/getall');
  }

  getAllPaging(params: any): Observable<any> {
    return this.restService.post('contact/getallpaging', params);
  }
 deleteContact(data: any): Observable<any> {
  return this.restService.post('contact/delete', data);
}

updateContact(data: any): Observable<any> {
  return this.restService.post('contact/update', data);
}

}
