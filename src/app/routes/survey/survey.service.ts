import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SurveyService {

    protected readonly restService = inject(RestService);

    getAllFormPaging(value:any): Observable<any> {
      return this.restService.post('form/getallpaging',value);
    }

    getAllForm(value:any): Observable<any> {
      return this.restService.post('form/getallbybusiness', value);
    }

    getAllFormData(value:any): Observable<any> {
      return this.restService.post('form/getallformdatapaging', value);
    }

    addForm(value : any): Observable<any> {
    return this.restService.post('form/create' , value);
  }

  deleteForm(value: any): Observable<any> {
    return this.restService.post('form/delete', value);
  }

  getAssignedBusinessUsers(value: any): Observable<any> {
    return this.restService.post('form/getassignedbusinessusers', value);
  }

  assignUser(value: any): Observable<any> {
    return this.restService.post('form/assignuser', value);
  }


   getAllPaging(value: any): Observable<any> {
    return this.restService.post('form/getallpaging', value);
  }
updateFormStatus(payload: any): Observable<any> {
  return this.restService.post('form/updatestatus', payload);
}

  

 updateForm(formData: any): Observable<any> {
    return this.restService.post('form/update', formData);
  }

}

