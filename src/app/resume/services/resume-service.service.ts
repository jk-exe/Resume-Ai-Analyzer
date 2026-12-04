import { Injectable,Inject } from '@angular/core';
import{HttpClient, HttpHeaders} from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ResumeServiceService {

  constructor(private http: HttpClient) { }
  apiUrl = 'http://127.0.0.1:8000';
  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
    }),
  };
  getResumes(): Observable<any> {
    return this.http.get(this.apiUrl);
  }
  uploadResume(formData: FormData): Observable<any> {
    const headers = new HttpHeaders({
      'enctype': 'multipart/form-data'
    });
    return this.http.post(`${this.apiUrl}/upload-resume`, formData, { headers });
  }
  signup(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/signup`, userData, this.httpOptions);
  }
  verifyEmail(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/verify-email`, { email }, this.httpOptions);
  }
  verifyMobile(mobile: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/verify-mobile`, { mobile }, this.httpOptions);
  }
  verifyOtp(token: string,type: number,otp: string): Observable<any> {
  const headers = {
    Authorization: `Bearer ${token}`
  };
    const formData = new FormData();
  formData.append('type', type.toString());
  formData.append('otp', otp);

  return this.http.post(`${this.apiUrl}/auth/verifyOtp`, formData, { headers });  
  }
  verifyToken(token: string): Observable<any> {
  const headers = {
    Authorization: `Bearer ${token}`
  };
  return this.http.post(
    `${this.apiUrl}/auth/verifyToken`,
    {},
    { headers }
  );
 }
 sendOtp(token:string,type:number): Observable<any> {
  const headers = {
    Authorization: `Bearer ${token}`
  };
    const formData = new FormData();
  formData.append('type', type.toString());

  return this.http.post(`${this.apiUrl}/auth/sendOTP`, formData, { headers });
 }
 signin(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login`, credentials, this.httpOptions);
  }
  getJobs(): Observable<any> {
    return this.http.post(`${this.apiUrl}/jobs`, {}, this.httpOptions);
  }
}
