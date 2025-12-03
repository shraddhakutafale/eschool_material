import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service'; // Assuming the path
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class QuoteService {

  // Inject RestService to make API calls
  protected readonly restService = inject(RestService);

  // Fetch all quotes
  getAllQuotesPaging(value:any): Observable<any> {
    return this.restService.post('quotation/getallpaging',value);
  }

  // Update quote information
  updateQuote(quoteId: any): Observable<any> {
    return this.restService.post('quotation/update', quoteId);
  }

  // Delete a quote
  deleteQuote(value: any): Observable<any> {
    return this.restService.post('quotation/delete', value);
  }

  // Add a new quote
  addQuote(value: any): Observable<any> {
    return this.restService.post('quotation/create', value);
  }

  // getDetailsByQuoteId(value:any): Observable<any> {
  //   return this.restService.post('quotation/getDetailsByQuoteId',value);
  // }


}
