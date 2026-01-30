import {Injectable, inject} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import { Observable } from 'rxjs';
import { IDocument } from '../models/document.models';

const MOCK_URL = '/document.json';

@Injectable({providedIn: 'root'})
export class DocumentApiService {
  private http = inject(HttpClient);

  getDocument(): Observable<IDocument> {
    return this.http.get<IDocument>(MOCK_URL); 
  }
}