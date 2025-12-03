import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WebsiteService {

 protected readonly restService = inject(RestService);

  getAllMenu(params: any) {
  return this.restService.post('website/getallpaging', params);
}
delete(value: any): Observable<any> {
  return this.restService.post('website/delete', value);
}
deleteContent(value: any): Observable<any> {
  return this.restService.post('website/deletecontent', value);
}


  getAllContent(params: any) {
  return this.restService.post('website/getallpagingcontent', params);
}
  getAll(): Observable<any> {
    return this.restService.get('website/getall' );
  }

createMenu(formData: FormData): Observable<any> {
  return this.restService.post('/website/create', formData);
}

updateContent(formData: FormData): Observable<any> {
  return this.restService.post('/website/updatecontent', formData);
}


createContent(formData: FormData): Observable<any> {
  return this.restService.post('/website/createcontent', formData);
}

uploadLogo(formData: FormData): Observable<any> {
  return this.restService.post('/website/createlogobanner', formData);
}
getLogoBanner(businessId: number): Observable<any> {
  return this.restService.get(`website/getalllogo/${businessId}`);
}


createElement(formData: FormData): Observable<any> {
  return this.restService.post('website/createelement', formData);
}


getAllIcon(): Observable<any> {
  return this.restService.get('website/getallicon'); 
}
getAllElement(): Observable<any> {
  return this.restService.get('website/getallelement');

}


deleteElement(value: any): Observable<any> {
  return this.restService.post('website/deleteelement', value);
}

 getAllScrolling(params: any) {
  return this.restService.post('website/getallpagingscrolling', params);
}

createScrolling(formData: FormData): Observable<any> {
  return this.restService.post('/website/createscrolling', formData);
}

  deletescrolling(value: any): Observable<any> {
    return this.restService.post('website/deletescrolling', value);
  }

  updateContentOrder(value: any): Observable<any> {
    return this.restService.post('website/updateContentOrder', value);
  }
}
