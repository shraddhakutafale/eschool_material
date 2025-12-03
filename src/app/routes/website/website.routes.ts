import { Routes } from '@angular/router';
import { MenuComponent } from './menu/menu.component';
import { ContentComponent } from './content/content.component';
import { EditContentComponent } from './edit-content/edit-content.component';
import { LogoBannerComponent } from './logo-banner/logo-banner.component';
import { HomeScrollingLinkComponent } from './home-scrolling-link/home-scrolling-link.component';

export const routes: Routes = [
  { path: 'menu', component: MenuComponent },
  { path: 'content', component: ContentComponent },
  { path: 'edit-content/:id', component: EditContentComponent },
  { path: 'logo-banner', component: LogoBannerComponent },
  { path: 'home-scrolling-link', component: HomeScrollingLinkComponent },
];
