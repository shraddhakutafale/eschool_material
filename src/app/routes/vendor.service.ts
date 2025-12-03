import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VendorService {

 protected readonly restService = inject(RestService);



 getAllVendorPaging(value:any): Observable<any> {
  return this.restService.post('vendor/getallpaging', value);
}

  getAllVendor(): Observable<any> {
    return this.restService.get('vendor/getall');
  }


  updateVendor(value: any): Observable<any> {
    return this.restService.post('vendor/update', value);
  }

  deleteVendor(value: any): Observable<any> {
    return this.restService.post('vendor/delete', value);
  }

  addVendor(value : any): Observable<any> {
    return this.restService.post('vendor/create', value);
  }}
