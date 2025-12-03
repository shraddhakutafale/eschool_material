import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SettingsService {

 protected readonly restService = inject(RestService);

    getAllDepartment(params: any) {
    return this.restService.post('settings/getallpaging', params);
  }
  delete(value: any): Observable<any> {
    return this.restService.post('settings/delete', value);
  }


  getAll(): Observable<any> {
    return this.restService.get('settings/getall' );
  }

  addDepartment(formData: FormData): Observable<any> {
    return this.restService.post('/settings/create', formData);
  }

  createContent(formData: FormData): Observable<any> {
    return this.restService.post('/website/createcontent', formData);
  }


// Fetch link Pagination
  getAllLinkPaging(value: any): Observable<any> {
    return this.restService.post('settings/getallpaginglink', value);
  }

  
  // Update Link information
  updateLink(value: any): Observable<any> {
    return this.restService.post('settings/updatelink', value);
  }

  deleteLink(value: any): Observable<any> {
    return this.restService.post('settings/deletelink', value);
  }

  // Add a new staff member
  addLink(value: any): Observable<any> {
    return this.restService.post('settings/createlink', value);
  }

 getAllFooterPaging(value: any): Observable<any> {
    return this.restService.post('settings/getallpagingfooter', value);
  }


  createFooter(formData: FormData): Observable<any> {
  return this.restService.post('/settings/createfooter', formData);
}



 getAllVisionMissionPaging(value: any): Observable<any> {
    return this.restService.post('settings/getallpagingvisionmission', value);
  }


  addVisionMission(value: any): Observable<any> {
  return this.restService.post('/settings/createvisionmission', value);
  }

 getAllFooter(): Observable<any> {
    return this.restService.get('/settings/getallfooter' );
  }

   deleteFooter(value: any): Observable<any> {
    return this.restService.post('settings/deletefooter', value);
  }
deleteVision(value: any): Observable<any> {
    return this.restService.post('settings/deletevisionmission', value);
  }
  updateFooter(value: any): Observable<any> {
    return this.restService.post('settings/updatefooter', value);
  }

}
