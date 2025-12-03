import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';

import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {

 protected readonly restService = inject(RestService);
  addCustomer(value : any): Observable<any> {
    return this.restService.post('customer/create' , value);
  }
  getAllCustomerPaging(value: any): Observable<any> {
    return this.restService.post('customer/getallpaging', value);
  }

  getAllCustomer(): Observable<any> {
    return this.restService.get('customer/getall');
  }

  updateCustomer(value: any): Observable<any> {
    return this.restService.post('customer/update', value);
  }

  deletecustomer(value: any): Observable<any> {
    return this.restService.post('customer/delete', value);
  }

}
