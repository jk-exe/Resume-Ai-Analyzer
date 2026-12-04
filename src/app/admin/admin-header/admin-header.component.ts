import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-header',
  templateUrl: './admin-header.component.html',
  styleUrls: ['./admin-header.component.scss']
})
export class AdminHeaderComponent {
  userData: any = {};
  userName: string = '';
  showMenu: boolean = false;
  
  constructor(private router: Router) 
  { 
    this.userData = JSON.parse(localStorage.getItem('user') || '{}');
    this.userName = this.userData?.name || 'Admin';
  }

  logout(): void {
    // Clear all localStorage
    localStorage.clear();
    // Redirect to login
    this.router.navigate(['/login']);
  }
 }
