import { inject, Injectable } from '@angular/core';
import { RestService } from '@shared/services/rest.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AcademicsService {




protected readonly restService = inject(RestService);

// Fetch student Pagination
 getAllPaging(value: any): Observable<any> {
    return this.restService.post('exam/getallpaging', value);
  }
  addExam(value: any): Observable<any> {
    return this.restService.post('exam/create', value);
  }
  updateExam(value: any): Observable<any> {
    return this.restService.post('exam/update', value);
  }

  deleteExam(value: any): Observable<any> {
    return this.restService.post('exam/delete', value);
  }

  getAll(): Observable<any> {
    return this.restService.get('exam/getall');
  }

  assignSubject(value: any): Observable<any> {
    return this.restService.post('exam/addallexamtimetable', value);
  }

  getAssignedSubjects(value: any): Observable<any> {
    return this.restService.post('exam/getsubjectsbyexam', value);
  }

}
