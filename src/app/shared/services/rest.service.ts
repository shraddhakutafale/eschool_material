import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '@env/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RestService {

  protected readonly http = inject(HttpClient);
  apiUrl = environment.apiUrl;

  post(url: string, data: any): Observable<any>{
    return this.http.post<any>(this.apiUrl+url, data);
  }

  get(url: string): Observable<any>{
    return this.http.get<any>(this.apiUrl+url);
  }

}
