import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ImportExcelsService {

   protected readonly restService = inject(RestService);
    
  
    importExcel(data: any): Observable<any> {
      return this.restService.post('data/import', data);
    }

      checkMobileExists(mobileNo: string): Observable<any> {
    return this.restService.post('data/checkMobileExists', { mobileNo });
  }
}
