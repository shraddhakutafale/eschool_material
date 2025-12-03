import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BlogService {


   protected readonly restService = inject(RestService);

     // Fetch staff Pagination
     getAllBlogPaging(value: any): Observable<any> {
       return this.restService.post('blog/getallpaging', value);
     }

    getAllBlog(): Observable<any> {
      return this.restService.get('blog/getall');
    }

    addBlog(value : any): Observable<any> {
      return this.restService.post('blog/create' , value);
    }

    updateBlog(value: any): Observable<any> {
      return this.restService.post('blog/update' , value);
    }


    deleteBlog(value: any): Observable<any> {
      return this.restService.post('blog/delete', value);
    }

    addMedia(formData: any): Observable<any> {
  return this.restService.post('blog/createmedia', formData);
}

    
    getAllMedia(): Observable<any> {
  return this.restService.get('blog/getallmedia');
}

}
