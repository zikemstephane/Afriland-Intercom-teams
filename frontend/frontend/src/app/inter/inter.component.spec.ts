import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class IntercomService {
  private apiUrl = 'http://localhost:8080/webhook/intercom'; // URL backend

  constructor(private http: HttpClient) {}

  getIntercomData(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }
}
