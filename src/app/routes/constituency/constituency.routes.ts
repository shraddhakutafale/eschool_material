import { Routes } from '@angular/router';

import { ConstituencyComponent } from './constituency/constituency.component';
import { AddConstituencyComponent } from './add-constituency/add-constituency.component';
import { Component } from '@angular/core';



export const routes: Routes = [
 { path:'constituency',
  component:ConstituencyComponent,
 },

  {
    path: 'add-constituency',
    component: AddConstituencyComponent,

  },
   {
    path: 'add-constituency/id',
    component: AddConstituencyComponent,

  },

  
  
  
    
];
