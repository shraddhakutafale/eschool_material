import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ImportexcelService {
  protected readonly restService = inject(RestService);
  

  importExcel(data: any): Observable<any> {
    return this.restService.post('item/import', data);
  }
}
