import { Routes } from '@angular/router';
import { ListPoComponent } from './list-po/list-po.component';
import { AddPoComponent } from './add-po/add-po.component';



export const routes: Routes = [
  { path: 'list-po', component: ListPoComponent },
  { path: 'add-po', component: AddPoComponent },
  { path: 'add-po/:id', component: AddPoComponent },

];
