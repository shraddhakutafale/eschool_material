import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MediaService {

    protected readonly restService = inject(RestService);


getAllGalleryPaging(value:any): Observable<any> {
     return this.restService.post('gallery/getallpaging', value);
   }
// Fetch all staff members
getAllGallery(): Observable<any> {
  return this.restService.get('gallery/getall');
}

  updateGallery(value: any): Observable<any> {
    return this.restService.post('gallery/update', value);
  }

  deleteGallery(value: any): Observable<any> {
    return this.restService.post('gallery/delete', value);
  }

  addGallery(value : any): Observable<any> {
    return this.restService.post('gallery/create' , value);
  }
}


