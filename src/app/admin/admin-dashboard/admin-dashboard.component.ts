import { Component,OnInit } from '@angular/core';
import { AdminServicesService } from '../admin-services.service';
@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
interviewData:any={}; 
constructor(private adminService: AdminServicesService) {}
ngOnInit() {
  this.loadInterview();
}
loadInterview()
{
  this.adminService.getinterviewSchedule({}).subscribe(
    (response) => {
      console.log(response);
      if(response.success){
        this.interviewData = response.interviews || [];
      }
      console.log('Interview schedule loaded successfully:', response);
    },
    (error) => {
      console.error('Error loading interview schedule:', error);
    }
  );
}
}
