import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ImportsExcelsService {

    protected readonly restService = inject(RestService);

      importExcel(data: any): Observable<any> {
        console.log(data);
          return this.restService.post('voter/import', data);
        }
}
