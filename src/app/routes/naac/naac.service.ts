import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NaacService {

 protected readonly restService = inject(RestService);


getAllNaac(params: any) {
  return this.restService.post('naac/getallpaging', params);
}

 addNaac(formData: FormData): Observable<any> {
  return this.restService.post('/naac/create', formData);
}


  delete(value: any): Observable<any> {
    return this.restService.post('naac/delete', value);
  }

}
