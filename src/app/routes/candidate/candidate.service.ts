import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';

@Injectable({
  providedIn: 'root'
})
export class CandidateService {
   protected readonly restService = inject(RestService);

  addCandidate(value : any) {
      return this.restService.post('candidate/create' , value);
    }
    getAllCandidatePaging(params: any) {
    return this.restService.post('candidate/getallpaging', params);
  }
    getAllCandidate() {

    return this.restService.get('candidate/getall');

  }
    updateCandidate(value: any) {
    return this.restService.post('candidate/update', value);
  }
    deleteCandidate(value: any) {
    return this.restService.post('candidate/delete', value);
  }
  
 addFamily(value : any) {
      return this.restService.post('candidate/createfamily' , value);
    }

 addPartnersPreference(value : any) {
      return this.restService.post('candidate/createpartnerspreference' , value);
    }
     addProfessional(value : any) {
      return this.restService.post('candidate/createprofessional' , value);
    }
}
