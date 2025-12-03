import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '@env/environment';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StudentService {

protected readonly restService = inject(RestService);
  updateStudent: any;

// Fetch student Pagination
 getAllStudentPaging(value: any): Observable<any> {
    return this.restService.post('student/getallpaging', value);
  }
// Fetch student Pagination
 getAllAlumni(value: any): Observable<any> {
    return this.restService.post('student/getallalumnipaging', value);
  }

  getAllStudentPaymentPaging(value: any): Observable<any> {
    return this.restService.post('student/getallpaymentpaging', value);
  }

  getAllStudentAddmissionPaging(value: any): Observable<any> {
    return this.restService.post('student/getalladmissionpaging', value);
  }


assignShiftToStudent(payload: any): Observable<any> {
  return this.restService.post('student/assignshifttostudent', payload);
}

  addAllPayment(paymentData: any): Observable<any> {
    return this.restService.post('student/addallpayment', paymentData);
  }

    addPayment(paymentData: any): Observable<any> {
    return this.restService.post('student/addpayment', paymentData);
  }


  // Fetch all Student members
  getAllStudent(): Observable<any> {
    return this.restService.get('student/getall');
  }

updatestudent(value: any): Observable<any> {
  return this.restService.post('student/update', value);
}

deletestudent(value: any): Observable<any> {
  return this.restService.post('student/delete', value);
}

deleteAlumni(value: any): Observable<any> {
  return this.restService.post('student/deletealumni', value);
}
 updateAlumni(value: any): Observable<any> {
    return this.restService.post('student/updatealumni', value);
  }

  // Add a new staff member
  addStudent(value: any): Observable<any> {
    return this.restService.post('student/create', value);
  }
  // Add a new staff member
  addAlumni(value: any): Observable<any> {
    return this.restService.post('student/createalumni', value);
  }

}
