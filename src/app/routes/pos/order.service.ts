import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  protected readonly restService = inject(RestService);

  getAllOrder(): Observable<any> {
    return this.restService.get('order/getall');
  }

  addOrder(value: any): Observable<any> {
    return this.restService.post('order/create', value);
  }

  updateOrder(value: any): Observable<any> {
    return this.restService.post('order/update', value);
  }

  getLastOrder(): Observable<any> {
    return this.restService.get('order/getlastorder');
  }

}
