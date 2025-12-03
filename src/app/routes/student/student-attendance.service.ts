import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StudentAttendanceService {
protected readonly restService = inject(RestService);
  updateStudent: any;
 // Fetch student Pagination
 getAllStudentPaging(value: any): Observable<any> {
    return this.restService.post('studentAttendance/getallpaging', value);
  }

  getAllStudentPaymentPaging(value: any): Observable<any> {
    return this.restService.post('studentAttendance/getallpaymentpaging', value);
  }

  getAllStudentAddmissionPaging(value: any): Observable<any> {
    return this.restService.post('studentAttendance/getalladmissionpaging', value);
  }

  addAllPayment(paymentData: any): Observable<any> {
    return this.restService.post('studentAttendance/addallpayment', paymentData);
  }

    addPayment(paymentData: any): Observable<any> {
    return this.restService.post('studentAttendance/addpayment', paymentData);
  }


  // Fetch all Student members
  getAllStudent(): Observable<any> {
    return this.restService.get('studentAttendance/getall');
  }

updatestudent(value: any): Observable<any> {
  return this.restService.post('studentAttendance/update', value);
}

deletestudent(value: any): Observable<any> {
  return this.restService.post('studentAttendance/delete', value);
}

  // Add a new staff member
  addStudent(value: any): Observable<any> {
    return this.restService.post('studentAttendance/create', value);
  }

}
