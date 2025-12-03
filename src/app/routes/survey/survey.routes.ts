import { Routes } from '@angular/router';
import { SurveyListComponent } from './survey-list/survey-list.component';
import { AddSurveyComponent } from './add-survey/add-survey.component';
import { SurveyDataComponent } from './survey-data/survey-data.component';
import { EditSurveyFormComponent } from './edit-survey-form/edit-survey-form.component';


export const routes: Routes = [
  { path: 'survey-list', component: SurveyListComponent },
  { path: 'add-survey', component: AddSurveyComponent },
  { path: 'survey-data', component: SurveyDataComponent },
{
  path: 'edit-survey-form/:formId',
  component: EditSurveyFormComponent
}


];
