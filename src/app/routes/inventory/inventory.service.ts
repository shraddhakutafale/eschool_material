import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {


  protected readonly restService = inject(RestService);

  getAllItem(): Observable<any> {
    return this.restService.get('item/getall');
  }

  additem(value: any): Observable<any> {
    return this.restService.post('item/create', value);
  }

  updateitem(value: any): Observable<any> {
    return this.restService.post('item/update', value);
  }

  deleteitem(value: any): Observable<any> {
    return this.restService.post('item/delete', value);
  }

  getAllItemCategory(value: any): Observable<any> {
    return this.restService.post('item/getallcategory', value);
  }

  additemCategory(value: any): Observable<any> {
    return this.restService.post('item/createcategory', value);
  }

  getAllUnits(): Observable<any> {
    return this.restService.get('item/getallunit');
  }
}
