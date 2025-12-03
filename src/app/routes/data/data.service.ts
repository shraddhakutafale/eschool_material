import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DataService {

  protected readonly restService = inject(RestService);
  addData(value : any): Observable<any> {
     return this.restService.post('data/create' , value);
   }
    getAllDataPaging(params: any): Observable<any> {
  return this.restService.post('data/getallpaging', params);
}

    getAllData(): Observable<any> {
      return this.restService.get('data/getall');
    }
    updateData(value: any): Observable<any> {
      return this.restService.post('data/update', value);
    }
    deleteData(value: any): Observable<any> {
      return this.restService.post('data/delete', value);
    }

      checkMobileExists(mobileNo: string): Observable<any> {
    return this.restService.post('data/checkMobileExists', { mobileNo });
  }
  
}
