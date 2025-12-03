import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class IotdataService {

  protected readonly restService = inject(RestService);

  getAllIotDevicePaging(value: any): Observable<any> {
    return this.restService.post('iotdevice/getallpaging', value);
  }

  getAllIotDevice(): Observable<any> {
    return this.restService.get('iotdevice/getall');
  }


}
