import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { AuthService, User } from '@core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BusinessService {

  private readonly auth = inject(AuthService);
  private readonly restService = inject(RestService);
  user!: User;

  getAllBusinessByUser(): Observable<any>{
    this.auth.user().subscribe((user: User) => (this.user = user));
    return this.restService.get('business/getallbyuser/'+this.user.userId);
  }

  getAllBusinessCategory(): Observable<any> {
    let params = {};
    return this.restService.post('business/getallbusinesscategory', params);
  }

  getAllBusinessSubCategory(businessCategoryId: number): Observable<any> {
    let params = {
      businessCategoryId: businessCategoryId
    };
    return this.restService.post('business/getallbusinesssubcategory', params);
  }

  deletebusiness(value : any): Observable<any> {
    return this.restService.post('business/delete' , value);
  }

  getAllBusiness(): Observable<any> {

    return this.restService.get('business/getall');
  }

  addbusiness(value : any): Observable<any> {
    value.userId = this.user.userId;
    return this.restService.post('business/create' , value);
  }

  updatebusiness(value : any): Observable<any> {
    return this.restService.post('business/update' , value);
  }
}
