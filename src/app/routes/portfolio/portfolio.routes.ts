import { Routes } from '@angular/router';
import { AddPortfolioComponent } from './add-portfolio/add-portfolio.component';
import { PortfolioListComponent } from './portfolio-list/portfolio-list.component';


export const routes: Routes = [
  { path: 'portfolio-list', component: PortfolioListComponent },
  { path: 'add-portfolio', component: AddPortfolioComponent },
  { path: 'add-portfolio/:id', component: AddPortfolioComponent },

];
