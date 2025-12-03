import { inject, Injectable } from '@angular/core';
import { AuthService } from '@core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BusinessContextService {
  private businessIdSubject = new BehaviorSubject<number>(0); // or null
  private authService = inject(AuthService);

  businessId$ = this.businessIdSubject.asObservable();

  setBusinessId(id: number) {
    localStorage.setItem('businessId', id.toString());
    this.businessIdSubject.next(id);
  }

  getBusinessId(): number {
    console.log(this.authService.user());
    return this.businessIdSubject.value;
  }
}
