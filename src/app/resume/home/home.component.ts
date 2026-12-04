import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ResumeServiceService } from '../services/resume-service.service';
import  Swal   from 'sweetalert2';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import{ OnInit, OnDestroy } from '@angular/core';


@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit, OnDestroy {
  selectedProfile = '';
  selectedFileName = '';
  userData: any = {};
  isEmployer: boolean = false;
  uploadedFile:any='';
  token: any;
  missingSkills: string[] = [];
  matchedSkills: string[] = [];
  keyPoints: string[] = [];
  score: number = 0;
  jobs: any[] = [];
  requredSkills: string[] = [];
  uploaded:boolean=false;
  constructor(private router: Router,private fb: FormBuilder,private resumeService:ResumeServiceService) {}
  uploadForm: FormGroup = this.fb.group({
    jobId:[0,Validators.required]

  });
  ngOnInit() {
    if(localStorage.getItem('token')){
      this.token = localStorage.getItem('token');
      this.userData = JSON.parse(localStorage.getItem('user') || '{}');
      console.log('User Data:', this.userData);
      // determine if the current user is an employer (usertype 2)
      this.isEmployer = (
        this.userData?.user_type == 2 || this.userData?.user_type == '2' ||
        this.userData?.userType == 2 || this.userData?.userType == '2' ||
        this.userData?.user_type == 'employer' || this.userData?.userType == 'employer'
      );
      this.getJobs();
    }
  }

  ngOnDestroy() {
  }

  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFileName = input.files[0].name;
      this.uploadedFile = input.files[0];
      console.log('Selected resume:', this.selectedFileName);
    }
  }

  submit() {
     if(this.uploadForm.value.jobId == 0){

      Swal.fire({
        icon:'warning',
        title:'Job Required',
        text:'Please select a job'
      });

      return;
    }
     if(!this.selectedFileName){

      Swal.fire({
        icon:'warning',
        title:'Resume Required',
        text:'Please upload resume'
      });

      return;
    }
      const formData = new FormData();

    formData.append('jobId',this.uploadForm.value.jobId.toString());
    formData.append('file',this.uploadedFile);
    formData.append('name',this.userData.name || '');
    formData.append('email',this.userData.email || '');
    formData.append('mobile',this.userData.mobile || '');
    // Add submit logic here
    this.resumeService.uploadResume(formData).subscribe({
      next:(res:any)=>{
        if(res && res.success)
        {
          this.uploaded=true;
          this.missingSkills = res.missingSkills || [];
          this.matchedSkills = res.matchedSkills || [];
          this.keyPoints = res.keyPoints || [];
          this.score = res.matchPercentage || 0;
          this.requredSkills = res.requiredSkills || [];
        }
      },
      error:(err:any)=>{

      }
    })
  }

  navigateTo(route: string) {
    this.router.navigate([route]);
  }
  getJobs(){
    this.resumeService.getJobs().subscribe({
      next:(res:any)=>{
        console.log(res);
        this.jobs = res.jobs || [];
      },
      error:(err:any)=>{
        console.error(err);
      }
    })
}
}
