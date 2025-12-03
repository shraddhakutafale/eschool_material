import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  // Inject RestService to make API calls
     protected readonly restService = inject(RestService);

    // Fetch order Pagination
    getAllOrderPaging(value: any): Observable<any> {
      return this.restService.post('order/getallpaging', value);
    }

     // Update quote information
     updateOrder(orderId: any): Observable<any> {
       return this.restService.post('order/update', orderId);
     }

     // Delete a quote
     deleteOrder(value: any): Observable<any> {
       return this.restService.post('order/delete', value);
     }

     getAllOrder(): Observable<any> {
      return this.restService.get('order/getall');
    }

     // Add a new quote
     addOrder(value: any): Observable<any> {
       return this.restService.post('order/create', value);
     }

     assignVendor(value: any): Observable<any> {
      return this.restService.post('order/assignVendor', value);
    }
   
// updateOrderStatus(value: any): Observable<any> {
//   return this.restService.post('order/updateStatus', value);
// }
updateOrderStatus(value: any): Observable<any> {
  return this.restService.post('order/updateStatus', value); // POST ✅
}



}
