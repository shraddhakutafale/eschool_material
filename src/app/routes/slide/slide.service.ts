import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SlideService {

   protected readonly restService = inject(RestService);



  addSlide(value: any): Observable<any> {
      return this.restService.post('slide/create', value);
    }


    updateSlide(value: any): Observable<any> {
      return this.restService.post('slide/update', value);
    }

    deleteSlide(value : any): Observable<any> {
      return this.restService.post('slide/delete' , value);
    }

    getAllSlide(): Observable<any> {
      return this.restService.get('slide/getall');
    }
}
