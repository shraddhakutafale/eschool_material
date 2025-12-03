import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';

import { Menu } from '@core';
import { Token, User } from './interface';
import { environment } from '@env/environment';
import { LocalStorageService } from '@shared';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  protected readonly http = inject(HttpClient);
  protected readonly localStorageService = inject(LocalStorageService);
  apiUrl = environment.apiUrl;

  login(email: string, password: string, rememberMe = false) {
    return this.http.post<Token>(this.apiUrl+'user/login', { email, password });
  }

  refresh(params: Record<string, any>) {
    return this.http.post<Token>('/auth/refresh', params);
  }

  logout() {
    return this.http.post<any>('/auth/logout', {});
  }

  user() {
    return this.http.get<User>(this.apiUrl+'user/profile');
  }

  menu() {
    return this.http.get<{ menu: Menu[] }>(this.apiUrl+'user/usermenu').pipe(map(res => {
      console.log(res);
      return res.menu
    }));
  }
}
