import { Component } from '@angular/core';
import {OnInit, OnDestroy, HostListener } from '@angular/core';
@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit, OnDestroy {
  title = 'AI Resume Analyzer';
  showUser:boolean=false;
  showDropdown:boolean=false;
  userData: any = {};
  constructor() { }

  ngOnInit(): void {
    if(localStorage.getItem('user')){
      this.userData = JSON.parse(localStorage.getItem('user') || '{}');
      this.showUser = true;
      this.showDropdown = false;
    }
  }

  toggleDropdown(): void {
    this.showDropdown = !this.showDropdown;
  }

  closeDropdown(): void {
    this.showDropdown = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const dropdown = (event.target as HTMLElement).closest('.user-dropdown');
    if (!dropdown && this.showDropdown) {
      this.closeDropdown();
    }
  }

  logout(): void {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    this.showUser = false;
    this.userData = {};
    this.showDropdown = false;
    window.location.href = '/login';
  }

  ngOnDestroy(): void {
  }
}
