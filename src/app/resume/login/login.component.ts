import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ResumeServiceService } from '../services/resume-service.service';
import { Router } from '@angular/router';
import  Swal   from 'sweetalert2';
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  loginForm!: FormGroup;
  submitted = false;

  constructor(private formBuilder: FormBuilder, private resumeService: ResumeServiceService,private router: Router) {
    this.createForm();
  }

  createForm() {
    this.loginForm = this.formBuilder.group({
      emailOrMobile: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  onSubmit() {
    this.submitted = true;
    if (this.loginForm.invalid) {
      return;
    }
    console.log('Login Form Value:', this.loginForm.value);
    // Add login logic here
    const param={
      contact:this.loginForm.value.emailOrMobile,
      password:this.loginForm.value.password};
    // Add login logic here
     this.resumeService.signin(param).subscribe({
        next: (response:any ) => {
          if(response && response.success){
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
          const user = response.user || {};
          const isAdmin = (
            user?.user_type == 2 || user?.user_type == '2' ||
            user?.userType == 2 || user?.userType == '2' ||
            user?.user_type == 'employer' || user?.userType == 'employer'
          );
          Swal.fire({
            title: 'Success!',
            text: 'Logged in successfully.',
            icon: 'success',
            timer: 2000,
            showConfirmButton: false,
            willClose: () => {
              this.router.navigate([ isAdmin ? '/admin/dashboard' : '/' ]);
            }
          });
          }else{
            Swal.fire({
                title: 'Error!',
                text: response.message || 'Login failed. Please try again.',
                icon: 'error'
              });
          }
          // Handle successful login (e.g., store token, redirect)
        },
        error: (error:any) => {
          console.error('Login failed:', error);
          // Handle login failure
        }
      });
  }
}
