import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from '@core';
import { environment } from '@env/environment';
import { RestService } from '@shared/services/rest.service';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CourseService {
  protected readonly restService = inject(RestService);
  private readonly authService = inject(AuthService);

  getAllPaging(value: any): Observable<any> {
    return this.restService.post('course/getallpaging', value);
  }

  getAllItemCategory(): Observable<any> {
    return this.restService.post('course/getallcategory', {}); // Empty body
  }


  getAll(): Observable<any> {
    return this.restService.get('course/getall' );
  }

  add(value: any): Observable<any> {
    return this.restService.post('course/create', value);
  }

  update(value: any): Observable<any> {
    return this.restService.post('course/update', value);
  }

  delete(value: any): Observable<any> {
    return this.restService.post('course/delete', value);
  }

  //SHIFT

  assignShift(value: any): Observable<any> {
    return this.restService.post('course/assignshift', value);
  }

  getAssignedShifts(value: any): Observable<any> {
    return this.restService.post('course/getshiftsbyitem', value);
  }

  getAllShift(): Observable<any> {
    return this.restService.get('course/getallshift');
  }

  deleteshift(value: any): Observable<any> {
    return this.restService.post('course/deleteshift', value);
  }

  getAllShiftPaging(value: any): Observable<any> {
    return this.restService.post('course/getshiftpaging', value);
  }
  addshift(value: any): Observable<any> {
    return this.restService.post('course/createshift', value);
  }

  updateshift(value: any): Observable<any> {
    return this.restService.post('course/updateshift', value);
  }


  //SUBJECT

  getAllSubject(): Observable<any> {
    return this.restService.get('course/getallsubject');
  }

  deletesubject(value: any): Observable<any> {
    return this.restService.post('course/deletesubject', value);
  }
  getAllSubjectPaging(value: any): Observable<any> {
    return this.restService.post('course/getsubjectpaging', value);
  }

  addsubject(value: any): Observable<any> {
    return this.restService.post('course/createsubject', value);
  }

  updatesubject(value: any): Observable<any> {
    return this.restService.post('course/updatesubject', value);
  }

  //FEE

  assignFee(value: any): Observable<any> {
    return this.restService.post('course/assignfee', value);
  }

  getAssignedFees(value: any): Observable<any> {
    return this.restService.post('course/getfeesbyitem', value);
  }

  getAllFee(): Observable<any> {
    return this.restService.get('course/getallfee');
  }

  deletefee(value: any): Observable<any> {
    return this.restService.post('course/deletefee', value);
  }

  getAllFeePaging(value: any): Observable<any> {
    return this.restService.post('course/getfeepaging', value);
  }

  addfee(value: any): Observable<any> {
    return this.restService.post('course/createfee', value);
  }

  updatefee(value: any): Observable<any> {
    return this.restService.post('course/updatefee', value);
  }

  // fees

  addfees(value: any): Observable<any> {
    return this.restService.post('course/createfees', value);
  }

  updatefees(value: any): Observable<any> {
    return this.restService.post('course/updatefees', value);
  }

  // batches

  addBatch(value: any): Observable<any> {
    return this.restService.post('course/createbatch', value);
  }

  updateBatch(value: any): Observable<any> {
    return this.restService.post('course/updatebatch', value);
  }

  // subject

  assignSubject(value: any): Observable<any> {
    return this.restService.post('course/assignsubject', value);
  }

  getAssignedSubjects(value: any): Observable<any> {
    return this.restService.post('course/getsubjectsbyitem', value);
  }

  addSubject(value: any): Observable<any> {
    return this.restService.post('course/createsubject', value);
  }

  updateSubject(value: any): Observable<any> {
    return this.restService.post('course/updatesubject', value);
  }
}
