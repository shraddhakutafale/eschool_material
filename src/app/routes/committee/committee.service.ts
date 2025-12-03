import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CommitteeService {


 protected readonly restService = inject(RestService);
 addCommittee(value : any): Observable<any> {
    return this.restService.post('committee/create' , value);
  }
  getAllCommitteePaging(params: any): Observable<any> {
    return this.restService.post('committee/getallpaging', params);
  }

  getAllCommittee(): Observable<any> {
    return this.restService.get('committee/getall');
  }

  updateCommittee(value: any): Observable<any> {
    return this.restService.post('committee/update', value);
  }

  deletecommittee(value: any): Observable<any> {
    return this.restService.post('committee/delete', value);
  }
  
}
