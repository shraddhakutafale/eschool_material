import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EventService {


 protected readonly restService = inject(RestService);

   // Fetch staff Pagination
   getAllEventPaging(value: any): Observable<any> {
     return this.restService.post('event/getallpaging', value);
   }

  getAllEvent(): Observable<any> {
    return this.restService.get('event/getall');
  }

  addEvent(value : any): Observable<any> {
    return this.restService.post('event/create' , value);
  }

  updateEvent(value: any): Observable<any> {
    return this.restService.post('event/update' , value);
  }


  deleteevent(value: any): Observable<any> {
    return this.restService.post('event/delete', value);
  }

}
