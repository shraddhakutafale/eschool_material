import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';

@Injectable({
  providedIn: 'root'
})
export class StatusService {
   protected readonly restService = inject(RestService);
  

  addStatus(value : any) {
    return this.restService.post('status/create' , value);
  }
  getAllStatusPaging(params: any) {
    return this.restService.post('status/getallpaging', params);
  }
  getAllStatus() {
    return this.restService.get('status/getall');
  }
  update(value: any) {
    return this.restService.post('status/update', value);
  }
  delete(value: any) {
    return this.restService.post('status/delete', value);
  }
}
