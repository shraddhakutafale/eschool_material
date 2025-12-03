import { Routes } from '@angular/router';
import { authGuard } from '@core';
import { AdminLayoutComponent } from '@theme/admin-layout/admin-layout.component';
import { AuthLayoutComponent } from '@theme/auth-layout/auth-layout.component';
import { DashboardComponent } from './routes/dashboard/dashboard.component';
import { Error403Component } from './routes/sessions/403.component';
import { Error404Component } from './routes/sessions/404.component';
import { Error500Component } from './routes/sessions/500.component';
import { LoginComponent } from './routes/sessions/login/login.component';
import { RegisterComponent } from './routes/sessions/register/register.component';
import { listBusinessComponent } from './routes/business/list-business/list-business.component';
import { ListUserComponent } from './routes/user/list-user/list-user.component';
import { PosComponent } from './routes/pos/pos/pos.component';
import { CustomLayoutComponent } from '@theme/custom-layout/custom-layout.component';
import { DashboardEducationComponent } from './routes/dashboard-education/dashboard-education.component';
import { DashboardEcommerceComponent } from './routes/dashboard-ecommerce/dashboard-ecommerce.component';
import { DashboardNgoComponent } from './routes/dashboard-ngo/dashboard-ngo.component';

export const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'dashboard-education', component: DashboardEducationComponent },
      { path: 'dashboard-ecommerce', component: DashboardEcommerceComponent },
      { path: 'dashboard-ngo', component: DashboardNgoComponent },

      { path: 'businesses', component: listBusinessComponent },

      { path: '403', component: Error403Component },
      { path: '404', component: Error404Component },
      { path: '500', component: Error500Component },
      {
        path: 'business',
        loadChildren: () => import('./routes/business/business.routes').then(m => m.routes),
      },
      {
        path: 'businessuser',
        loadChildren: () => import('./routes/businessuser/businessuser.routes').then(m => m.routes),
      },
      {
        path: 'user',
        loadChildren: () => import('./routes/user/user.routes').then(m => m.routes),
      },
      {
        path: 'lead',
        loadChildren: () => import('./routes/lead/lead.routes').then(m => m.routes),
      },
      {
        path: 'course',
        loadChildren: () => import('./routes/course/course.routes').then(m => m.routes),
      },
      {
        path:'portfolio',
        loadChildren: () => import('./routes/portfolio/portfolio.routes').then(m => m.routes),
      },
      {
        path: 'quote',
        loadChildren: () => import('./routes/quote/quote.routes').then(m => m.routes),
      },
      {
        path: 'slide',
        loadChildren: () => import('./routes/slide/slide.routes').then(m => m.routes),
      },
      {
        path: 'po',
        loadChildren: () => import('./routes/po/po.routes').then(m => m.routes),
      },
      {
        path: 'order',
        loadChildren: () => import('./routes/order/order.routes').then(m => m.routes),
      },

      {
        path: 'setting',
        loadChildren: () => import('./routes/setting/setting.routes').then(m => m.routes),
      },

      {
        path: 'product',
        loadChildren: () => import('./routes/product/product.routes').then(m => m.routes),
      },
      {
        path: 'service',
        loadChildren: () => import('./routes/service/service.routes').then(m => m.routes),
      },
      {
        path: 'testimonial',
        loadChildren: () => import('./routes/testimonial/testimonial.routes').then(m => m.routes),
      },

      {
        path: 'student',
        loadChildren: () => import('./routes/student/student.routes').then(m => m.routes),
      },
      
      {
        path: 'customer',
        loadChildren: () => import('./routes/customer/customer.routes').then(m => m.routes),
      },

      {
        path: 'academics',
        loadChildren: () => import('./routes/academics/academics.routes').then(m => m.routes),
      },
      {
        path: 'vendor',
        loadChildren: () => import('./routes/vendor/vendor.routes').then(m => m.routes),
      },

      {
        path: 'iotdata',
        loadChildren: () => import('./routes/iotdata/iotdata.routes').then(m => m.routes),
      },

      {
        path: 'offer',
        loadChildren: () => import('./routes/discount-offer/offer.routes').then(m => m.routes),
      },


      {
        path: 'blog',
        loadChildren: () => import('./routes/blog/blog.routes').then(m => m.routes),
      },
      {
        path: 'link',
        loadChildren: () => import('./routes/link/link.routes').then(m => m.routes),
      },
      {
        path: 'staff',
        loadChildren: () => import('./routes/staff/staff.routes').then(m => m.routes),
      },
      {
        path: 'naac',
        loadChildren: () => import('./routes/naac/naac.routes').then(m => m.routes),
      },

      {
        path: 'website',
        loadChildren: () => import('./routes/website/website.routes').then(m => m.routes),
      },

       {
        path: 'settings',
        loadChildren: () => import('./routes/settings/settings.routes').then(m => m.routes),
      },
      
      {
        path: 'member',
        loadChildren: () => import('./routes/member/member.routes').then(m => m.routes),
      },

      {
        path: 'donation',
        loadChildren: () => import('./routes/donation/donation.routes').then(m => m.routes),
      },

      {
        path: 'survey',
        loadChildren: () => import('./routes/survey/survey.routes').then(m => m.routes),
      },

      {
        path: 'event',
        loadChildren: () => import('./routes/event/event.routes').then(m => m.routes),
      },
      {
        path: 'inventory',
        loadChildren: () => import('./routes/inventory/inventory.routes').then(m => m.routes),
      },
      {
        path: 'pos',
        loadChildren: () => import('./routes/pos/pos.routes').then(m => m.routes),
      },
      {
        path: 'purchase',
        loadChildren: () => import('./routes/purchase/purchase.routes').then(m => m.routes),
      },
      {
        path: 'design',
        loadChildren: () => import('./routes/design/design.routes').then(m => m.routes),
      },
      {
        path: 'material',
        loadChildren: () => import('./routes/material/material.routes').then(m => m.routes),
      },
      {
        path: 'gallery',
        loadChildren: () => import('./routes/media/media.routes').then(m => m.routes),
      },
      {
        path: 'forms',
        loadChildren: () => import('./routes/forms/forms.routes').then(m => m.routes),
      },
      {
        path: 'tables',
        loadChildren: () => import('./routes/tables/tables.routes').then(m => m.routes),
      },
      {
        path: 'profile',
        loadChildren: () => import('./routes/profile/profile.routes').then(m => m.routes),
      },
      {
        path: 'permissions',
        loadChildren: () => import('./routes/permissions/permissions.routes').then(m => m.routes),
      },
      {
        path: 'utilities',
        loadChildren: () => import('./routes/utilities/utilities.routes').then(m => m.routes),
      },
      {
        path: 'material',
        loadChildren: () => import('./routes/material/material.routes').then(m => m.routes),
      },
      {
        path:'committee',
        loadChildren: () => import('./routes/committee/committee.routes').then(m => m.routes),
      },
       {
        path:'data',
        loadChildren: () => import('./routes/data/data.routes').then(m => m.routes),
      },

       {
        path:'candidate',
        loadChildren: () => import('./routes/candidate/candidate.routes').then(m => m.routes),
      },
      {
        path:'constituency',
        loadChildren: () => import('./routes/constituency/constituency.routes').then(m => m.routes),
      },
      {
        path:'parliament',
        loadChildren: () => import('./routes/parliament/parliament.routes').then(m => m.routes),
      },
      {
        path:'voter',
        loadChildren: () => import('./routes/voter/voter.routes').then(m => m.routes),
        
      },
       {
        path:'part',
        loadChildren: () => import('./routes/part/part.routes').then(m => m.routes),
      },
      
      {
        path:'inquiry',
        loadChildren: () => import('./routes/inquiry/inquiry.routes').then(m => m.routes),
      },
      {
        path:'status',
        loadChildren: () => import('./routes/status/status .routes').then(m => m.routes),
      },
   


    ],
  },
  {
    path: 'auth',
    component: AuthLayoutComponent,
    children: [
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
