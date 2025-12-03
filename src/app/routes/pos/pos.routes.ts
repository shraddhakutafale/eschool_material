import { Routes } from '@angular/router';
import { PosComponent } from './pos/pos.component';


export const routes: Routes = [
  { path: 'pos', component: PosComponent },
  { path: '**', redirectTo: 'pos' }
];
