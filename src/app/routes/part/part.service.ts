import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';

@Injectable({
  providedIn: 'root'
})
export class PartService {

      protected readonly restService = inject(RestService);

  getAllConstituencyPaging(params: any) {
    return this.restService.post('constituency/getallpaging', params);
  }

   getAllStates(params: any) {
        return this.restService.post('state/getallpaging', params);
       }
    getAllDistrictPaging(params: any) {
  return this.restService.post('district/getallpaging', params);
}
 addPart(value: any) {
    return this.restService.post('part/create', value);
  }
  
    getAllPartPaging(params: any) {
    return this.restService.post('part/getallpaging', params);
  }
    update(value: any) {
    return this.restService.post('part/update', value);
  }
  delete(value: any) {
    return this.restService.post('part/delete', value);
  }
 


}
