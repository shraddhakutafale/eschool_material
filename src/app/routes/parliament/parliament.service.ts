import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';

@Injectable({
  providedIn: 'root'
})
export class ParliamentService {

    protected readonly restService = inject(RestService);

    addParliament(value : any) {
        return this.restService.post('parliament/create' , value);
      }
      getAllParliamentPaging(params: any) {
        return this.restService.post('parliament/getallpaging', params);
      }
       getAllStates(params: any) {
        return this.restService.post('state/getallpaging', params);
       }
      getAllParliament() {
        return this.restService.get('parliament/getall');
      }
      update(value: any) {
        return this.restService.post('parliament/update', value);
      }
       delete(value: any) {
    return this.restService.post('parliament/delete', value);
  }


}
