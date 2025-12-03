import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private readonly restService = inject(RestService)

  register(value: any): Observable<any> {
    return this.restService.post('user/registerbusinessuser', value)
  }

  changePassword(value: any): Observable<any> {
    return this.restService.post('user/changePassword', value)
  }

  // user.service.ts
  businessUserRegister(value: { email: string; password: string }): Observable<any> {
    return this.restService.post('user/businessuserregister', value);
  }

  getAllBusinessUser(value:any): Observable<any> {
    return this.restService.post('user/getallbusinessuser', value);
  }


  getAllUser(): Observable<any> {
    return this.restService.get('user/getall');
  }

  addUser(value: any): Observable<any> {
    return this.restService.post('user/create', value);
  }

  updateUser(value: any): Observable<any> {
    return this.restService.post('user/update', value);
  }

  deleteUser(value: any): Observable<any> {
    return this.restService.post('user/delete', value);
  }
  getAllBusinessPaging(value: any): Observable<any> {
    return this.restService.post('user/getbusinessespaging', value);
  }


  getAllPermissionByCategory(value: any): Observable<any> {
    return this.restService.post('user/getallpermissionbycategory', value);
  }

  updatePermissions(permissions: any[]): Observable<any> {
    return this.restService.post('user/updatepermissions', permissions);
  }


  getAllRole(): Observable<any> {
    return this.restService.get('user/getallrole');
  }

  addRole(value: any): Observable<any> {
    return this.restService.post('user/createrole', value);
  }

  updateRole(value: any): Observable<any> {
    return this.restService.post('user/updaterole', value);
  }

  delete(value: any): Observable<any> {
    return this.restService.post('user/deleterole', value);
  }



  getAllRight(value: any): Observable<any> {
    return this.restService.get('user/getallright');
  }

  addRight(value: any): Observable<any> {
    return this.restService.post('user/createright', value);
  }

  updateRight(value: any): Observable<any> {
    return this.restService.post('user/updateright', value);
  }

  deleteRight(value: any): Observable<any> {
    return this.restService.post('user/deleteright', value);
  }

  getAllRights() {
    return this.restService.get('user/getallright');
  }



  getAllTenant(value: any): Observable<any> {
    return this.restService.get('user/getalltenant');
  }

  addTenant(value: any): Observable<any> {
    return this.restService.post('tenant/create', value);
  }

  generateDatabase(value: any): Observable<any> {
    return this.restService.post('tenant/generatedatabase', value);
  }

  updateTenant(value: any): Observable<any> {
    return this.restService.post('user/updatetenant', value);
  }

  deleteTenant(value: any): Observable<any> {
    return this.restService.post('user/deletetenant', value);
  }

  getAllBusiness(value: any): Observable<any> {
    return this.restService.get('user/getallbusiness');
  }

  addBusiness(value: any): Observable<any> {
    return this.restService.post('user/createbusiness', value);
  }

  updateBusiness(value: any): Observable<any> {
    return this.restService.post('user/updatebusiness', value);
  }

  deleteBusiness(value: any): Observable<any> {
    return this.restService.post('user/deletebusiness', value);
  }



  getAllBusinessCategory(value: any): Observable<any> {
    return this.restService.get('user/getallbusinesscategory');
  }
  getAllTenantName(value: any): Observable<any> {
    return this.restService.get('user/getalltenantname');
  }

  assignBusiness(value: any): Observable<any> {
    return this.restService.post('user/assignbusiness', value);
  }

}
