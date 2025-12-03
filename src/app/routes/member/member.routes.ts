import { Routes } from '@angular/router';
import { MemberListComponent } from './member-list/member-list.component';
import { AddMemberComponent } from './add-member/add-member.component';
import { ViewMemberComponent } from './view-member/view-member.component';
import { MemberReceiptComponent } from './member-receipt/member-receipt.component';


export const routes: Routes = [
  { path: 'member-list', component: MemberListComponent },
  { path: 'add-member', component: AddMemberComponent },
  { path: 'add-member/:id',component: AddMemberComponent  },
  { path: 'member-receipt', component: MemberReceiptComponent },
  { path: 'view-member',component: ViewMemberComponent },
  



];
