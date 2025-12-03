import { Routes } from '@angular/router';
import { ListOrderComponent } from './list-order/list-order.component';
import { AddOrderComponent } from './add-order/add-order.component';
import { OrderStatusComponent } from './order-status/order-status.component';




export const routes: Routes = [
  { path: 'list-order', component: ListOrderComponent },
  { path: 'add-order', component: AddOrderComponent },
  { path: 'add-order/:id', component: AddOrderComponent },
  { path: 'order-status', component: OrderStatusComponent },


];
