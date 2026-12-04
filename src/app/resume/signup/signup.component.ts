import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ResumeServiceService } from '../services/resume-service.service';
import { Router } from '@angular/router';
import  Swal   from 'sweetalert2';
@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss']
})
export class SignupComponent {
  signupForm!: FormGroup;
  submitted = false;

  constructor(private formBuilder: FormBuilder, private resumeService: ResumeServiceService,private router: Router) {
    this.createForm();
  }

  createForm() {
    this.signupForm = this.formBuilder.group({
      userType: ['jobseeker', Validators.required],
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.minLength(3)]],
      mobile: ['', [Validators.required, Validators.minLength(10)]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  get f() {
    return this.signupForm.controls;
  }

  onSubmit() {
    this.submitted = true;
    if (this.signupForm.invalid) {
      return;
    }
    const payload={
      user_type:this.signupForm.value.userType,
      name:this.signupForm.value.name,
      email:this.signupForm.value.email,
      mobile:this.signupForm.value.mobile,
      password:this.signupForm.value.password
    }
    console.log('Signup Form Value:', this.signupForm.value);
    // Add signup logic here
    this.resumeService.signup(payload).subscribe(
     {
        next: (response:any) => {
          if(response && response.success){
          Swal.fire({
                title: 'Success!',
                text: 'Account created successfully.',
                icon: 'success',
                timer: 2000,
                showConfirmButton: false,
                willClose: () => {
                  this.router.navigate(['/verify']);
                }
              });
            localStorage.setItem('token', response.token);
          } else {
            console.error('Signup failed:', response);
          }
        },
        error: (error:any) => {
          console.error('Signup failed:', error);
        }
     }
    );
  }
}
