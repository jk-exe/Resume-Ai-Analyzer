import { Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  showHeaderFooter = true;
  userType: 'admin' | 'user' | null = null;
  constructor(private router: Router) {
    
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      const url = event.urlAfterRedirects || event.url;
      this.showHeaderFooter = !['/login', '/signup','/verify'].includes(url);
    });
    if(localStorage.getItem('user')) {
      const user = JSON.parse(localStorage.getItem('user')!);
      //this.userType = user.type;
      if(user.user_type === 1) {
        this.userType = 'user';
      }
    }
  }
}
