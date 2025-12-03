import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DonationService {

  protected readonly restService = inject(RestService);

  getAllDonationPaging(value:any): Observable<any> {
    return this.restService.post('donation/getallpaging',value);
  }

    getAllDonation(): Observable<any> {
      return this.restService.get('donation/getall');
    }

    adddonation(value: any): Observable<any> {
      return this.restService.post('donation/create', value);
    }


    updatedonation(value: any): Observable<any> {
      return this.restService.post('donation/update', value);
    }

    deletedonation(value: any): Observable<any> {
      return this.restService.post('donation/delete', value);
    }
}
