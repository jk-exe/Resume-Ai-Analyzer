import { Injectable,Inject } from '@angular/core';
import{HttpClient, HttpHeaders} from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminServicesService {
apiUrl = '';
headers='';
httpOptions={};;
  constructor(private http: HttpClient) {
    
  this.apiUrl = 'http://127.0.0.1:8000';
  this.httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
    }),
  };
   }
  getJobs(): Observable<any> {
    return this.http.post(`${this.apiUrl}/jobs`, {}, this.httpOptions);
  }
  searchCandidates(criteria: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/get-candidates`, criteria, this.httpOptions);
  }
  updateCandidate(criteria: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/update-resume-status`, criteria, this.httpOptions);
  }
  sortlistCandidates(criteria: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/shortlisted-candidates`, criteria, this.httpOptions);
  }
  saveInterview(criteria: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/save-interview`, criteria, this.httpOptions);
  }
  getinterviewSchedule(criteria: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/interview-list`, criteria, this.httpOptions);
  }
}
