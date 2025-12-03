import { Routes } from "@angular/router";
import { AddExamComponent } from "./add-exam/add-exam.component";
import { ExamListComponent } from "./exam-list/exam-list.component";
import { ResultListComponent } from "./result-list/result-list.component";


export const routes: Routes = [
  { path: 'exam-list', component: ExamListComponent },
  { path: 'result-list', component: ResultListComponent },


  { path: 'add-exam', component: AddExamComponent },
  { path: 'add-exam/:id', component: AddExamComponent},

];
