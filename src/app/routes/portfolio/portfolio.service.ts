import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PortfolioService {
protected readonly restService = inject(RestService);

   // Fetch staff Pagination
   getAllPortfolioPaging(value: any): Observable<any> {
     return this.restService.post('portfolio/getallpaging', value);
   }

  getAllPortfolio(): Observable<any> {
    return this.restService.get('portfolio/getall');
  }

  addPortfolio(value : any): Observable<any> {
    return this.restService.post('portfolio/create' , value);
  }

  updatePortfolio(value: any): Observable<any> {
    return this.restService.post('portfolio/update' , value);
  }


  deleteportfolio(value: any): Observable<any> {
    return this.restService.post('portfolio/delete', value);
  }

}
