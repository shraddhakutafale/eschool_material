import { Routes } from '@angular/router';
import { EventListComponent } from './event-list/event-list.component';
import { AddEventComponent } from './add-event/add-event.component';
import { ViewEventComponent } from './view-event/view-event.component';


export const routes: Routes = [
   { path: 'event-list', component: EventListComponent },
    { path: 'view-event', component: ViewEventComponent },
    { path: 'add-event', component: AddEventComponent },
    { path: 'add-event/:id', component: AddEventComponent },
];
