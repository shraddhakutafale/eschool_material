import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VoterService {

   protected readonly restService = inject(RestService);

   addVoter(formData: FormData) {
  return this.restService.post('voter/create', formData);
}

updateVoter(formData: FormData) {
  return this.restService.post('voter/update', formData);
}


    // addVoter(value : any) {
    //     return this.restService.post('voter/create' , value);
    //   }
     getAllVoterPaging(value:any) {
      return this.restService.post('voter/getallpaging', value);
      
    }
    getAllVoter() {
      return this.restService.get('voter/getall');
    }
    getVoterById(id: number) {
      return this.restService.get(`voter/${id}`);
    }
     deleteVoter(value: any): Observable<any> {
          return this.restService.post('voter/delete', value);
        }
   
    // deleteVoter(id: number) {
    //   return this.restService.delete(`voter/${id}`);
    // }

    //  updateVoter(value: any) {
    //     return this.restService.post('voter/update', value);
    //   }
    
    
}
