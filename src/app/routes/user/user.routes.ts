import { Routes } from '@angular/router';
import { ListUserComponent } from './list-user/list-user.component';
import { PermissionComponent } from './permission/permission.component';
import { RightComponent } from './right/right.component';
import { TenantComponent } from './tenant/tenant.component';
import { BusinessComponent } from './business/business.component';
import { PermissionTableComponent } from './permission-table/permission-table.component';


export const routes: Routes = [
  { path: 'user-list', component: ListUserComponent },
  { path: 'permission', component: PermissionComponent},
  { path: 'right', component: RightComponent},
  { path: 'tenant', component: TenantComponent},
  { path: 'business', component: BusinessComponent},
  {
  path: 'permission-table/:roleId/:categoryId',
  component: PermissionTableComponent, 
}



];
