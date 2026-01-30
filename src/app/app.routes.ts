import { Routes } from '@angular/router';
import { DocumentComponent } from './document/document.component';

export const routes: Routes = [
  {
    path: 'documents/:documentId',
    pathMatch: 'full',
    component: DocumentComponent
  },
  {
    path: '**',
    redirectTo: 'documents/1'
  }
];
