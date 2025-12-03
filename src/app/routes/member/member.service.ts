import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MemberService {

  protected readonly restService = inject(RestService);

  getAllMemberPaging(value:any): Observable<any> {
    return this.restService.post('member/getallpaging',value);
  }

  getAllMember(): Observable<any> {
    return this.restService.get('member/getall');
  }

  addmember(value: any): Observable<any> {
    return this.restService.post('member/create', value);
  }


  updatemember(value: any): Observable<any> {
    return this.restService.post('member/update', value);
  }

  deletemember(value: any): Observable<any> {
    return this.restService.post('member/delete', value);
  }

}
