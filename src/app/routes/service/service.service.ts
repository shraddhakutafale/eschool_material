import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ServiceService {
 protected readonly restService = inject(RestService);


  getAllService(): Observable<any> {
    return this.restService.get('item/getall');
  }
 
  addService(formData: any): Observable<any> {
    return this.restService.post('item/create', formData);
  }


  updateService(itemId: any): Observable<any> {
    return this.restService.post('item/update', itemId);
  }

  deleteService(value: any): Observable<any> {
    return this.restService.post('item/delete', value);
  }

addMedia(formData: any): Observable<any> {
  return this.restService.post('blog/createmedia', formData);
}

getAllMedia(): Observable<any> {
  return this.restService.get('blog/getallmedia');
}

}

