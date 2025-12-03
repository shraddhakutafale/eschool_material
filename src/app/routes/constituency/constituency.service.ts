import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';

@Injectable({
  providedIn: 'root'
})
export class ConstituencyService {


 protected readonly restService = inject(RestService);

  addConstituency(value : any) {
    return this.restService.post('constituency/create' , value);
  }
  getAllConstituencyPaging(params: any) {
    return this.restService.post('constituency/getallpaging', params);
  }
  getAllConstituency() {
    return this.restService.get('constituency/getall');
  }
  update(value: any) {
    return this.restService.post('constituency/update', value);
  }
  delete(value: any) {
    return this.restService.post('constituency/delete', value);
  }
   getAllStates(params: any) {
        return this.restService.post('state/getallpaging', params);
       }

    getAllDistricts(params: any) {
  return this.restService.post('district/getallpaging', params);
}



}
