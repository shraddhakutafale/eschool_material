import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { DashboardService } from './dashboard.service';
import { CommonModule } from '@angular/common';
import { DashboardEducationTraningComponent } from './dashboard-education-traning/dashboard-education-traning.component';
import { MtxAlertModule } from '@ng-matero/extensions/alert';
import { UserService } from '../user/user.service';
import { AuthService } from '@core';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  imports: [
    CommonModule,
    MtxAlertModule,
    DashboardEducationTraningComponent
  ],
})
export class DashboardComponent implements OnInit{
  public authService = inject(AuthService);

  isShowAlert = true;
  user: any;

  ngOnInit(): void {
    this.authService.user().subscribe((user) => {
      this.user = user;
      this.isShowAlert = !user?.isAdmin;
    });

  }

  ngAfterViewInit(): void {

  }

  onAlertDismiss() {
    this.isShowAlert = false;
  }
}
