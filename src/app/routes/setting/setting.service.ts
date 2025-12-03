import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SettingService {
  private readonly restService = inject(RestService);

  getAllSms(): Observable<any> {
    return this.restService.get('setting/getallsms');
  }
  deleteSms(value: any): Observable<any> {
    return this.restService.post('setting/deletesms', value);
  }
  addSms(value: any): Observable<any> {
    return this.restService.post('setting/createsms', value);
  }
  updateSms(value: any): Observable<any> {
    return this.restService.post('setting/updatesms', value);
  }


  getAllFirebase(): Observable<any> {
    return this.restService.get('setting/getallfirebase');
  }
  deleteFirebase(value: any): Observable<any> {
    return this.restService.post('setting/deletefirebase', value);
  }

  addFirebase(value: any): Observable<any> {
    return this.restService.post('setting/createfirebase', value);
  }
  updateFirebase(value: any): Observable<any> {
    return this.restService.post('setting/updatefirebase', value);
  }


  getAllSmtp(): Observable<any> {
    return this.restService.get('setting/getallsmtp');
  }
  deleteSmtp(value: any): Observable<any> {
    return this.restService.post('setting/deletesmtp', value);
  }

  addSmtp(value: any): Observable<any> {
    return this.restService.post('setting/createsmtp', value);
  }
  updateSmtp(value: any): Observable<any> {
    return this.restService.post('setting/updatesmtp', value);
  }


}
