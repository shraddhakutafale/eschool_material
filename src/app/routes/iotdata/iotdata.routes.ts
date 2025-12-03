import { Routes } from '@angular/router';
import { IotdataListComponent } from './iotdata-list/iotdata-list.component';


export const routes: Routes = [
  { path: 'iotdata-list', component: IotdataListComponent},
  { path: '**', redirectTo: 'iotdata-list' }

];
