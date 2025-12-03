import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PoService {

  
    // Inject RestService to make API calls
    protected readonly restService = inject(RestService);
  
   // Fetch staff Pagination
   getAllPoPaging(value: any): Observable<any> {
    return this.restService.post('po/getallpaging', value);
  }

  
    // Update quote information
    updatePo(poId: any): Observable<any> {
      return this.restService.post('po/update', poId);
    }
  
    // Delete a quote
    deletePo(value: any): Observable<any> {
      return this.restService.post('po/delete', value);
    }
  
    // Add a new quote
    addPo(value: any): Observable<any> {
      return this.restService.post('po/create', value);
    }
    
    getAllProduct(): Observable<any> {
  return this.restService.post('item/getall', {}); // No params
}

}
