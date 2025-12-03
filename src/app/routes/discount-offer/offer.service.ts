import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OfferService {

protected readonly restService = inject(RestService);



getAllOffersPaging(value:any): Observable<any> {
  return this.restService.post('offer/getallpaging', value);
}

  getAllOffer(): Observable<any> {
    return this.restService.get('offer/getall');
  }


  updateOffer(value: any): Observable<any> {
    return this.restService.post('offer/update', value);
  }


  deleteOffer(value: any): Observable<any> {
    return this.restService.post('offer/delete', value);
  }
  addOffer(value : any): Observable<any> {
    return this.restService.post('offer/create', value);
  }

    getAllProductPaging(params:any): Observable<any> {
    return this.restService.post('item/getallpaging', params);
  }
  getAllItemCategory(value: any): Observable<any> {
    return this.restService.post('item/getallcategory', value);
  }

}

