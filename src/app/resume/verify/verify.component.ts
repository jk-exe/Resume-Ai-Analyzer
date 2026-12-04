import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { ResumeServiceService } from '../services/resume-service.service';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-verify',
  templateUrl: './verify.component.html',
  styleUrls: ['./verify.component.scss']
})
export class VerifyComponent implements OnInit, OnDestroy {
  emailForm!: FormGroup;
  mobileForm!: FormGroup;

  emailVerified = false;
  mobileVerified = false;

  emailOtpSent = false;
  mobileOtpSent = false;

  emailOtpTimer = 0;
  mobileOtpTimer = 0;

  private destroy$ = new Subject<void>();
  private emailTimerInterval: any;
  private mobileTimerInterval: any;
  token: any;
  userData: any = {};
  constructor(private fb: FormBuilder, private resumeService: ResumeServiceService, private router: Router) {}

  ngOnInit(): void {
    this.initializeForms();
    if(localStorage.getItem('token')){
      this.token = localStorage.getItem('token');
      this.decodeToken(this.token);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.emailTimerInterval) clearInterval(this.emailTimerInterval);
    if (this.mobileTimerInterval) clearInterval(this.mobileTimerInterval);
  }

  private initializeForms(): void {
    // Email Form
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      otp: ['', [Validators.minLength(6), Validators.maxLength(6)]]
    });

    // Mobile Form
    this.mobileForm = this.fb.group({
      mobile: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      otp: ['', [Validators.minLength(6), Validators.maxLength(6)]]
    });
  }

  /**
   * Send OTP to email
   */
  sendEmailOtp(): void {
    if (this.emailForm.get('email')?.invalid) {
      return;
    }

    const email = this.emailForm.get('email')?.value;
    console.log('Sending OTP to email:', email);

    // TODO: Call your API service to send OTP
    this.resumeService.sendOtp(this.token, 2).subscribe( // 2 represents email OTP
      (response) => {
        if(response && response.success){
          console.log('Email OTP sent successfully:', response);
          Swal.fire('Success', 'OTP sent to your email!', 'success');
          this.emailOtpSent = true;
          this.startEmailTimer();
        } else {
          console.error('Error sending email OTP:', response);
          Swal.fire('Error', 'Failed to send OTP. Please try again.', 'error');
        }
      },
      (error) => console.error('Error sending email OTP:', error)
    );

    // For demo purposes:
    this.emailOtpSent = true;
    this.startEmailTimer();
  }

  /**
   * Verify email OTP
   */
  verifyEmailOtp(): void {
    if (this.emailForm.get('otp')?.invalid) {
      return;
    }

    const email = this.emailForm.get('email')?.value;
    const otp = this.emailForm.get('otp')?.value;

    console.log('Verifying email OTP:', { email, otp });

    // TODO: Call your API service to verify OTP
    this.resumeService.verifyOtp(this.token, 2, otp).subscribe(
      (response) => {
          if(response && response.success){ 
        this.emailVerified = true;
        this.emailForm.patchValue({ email: email }, { emitEvent: false });
          Swal.fire('Success', 'Email verified successfully!', 'success');
          this.checkAndRedirectIfBothVerified();
          } else {
            console.error('Error verifying email OTP:', response);
            Swal.fire('Error', 'Failed to verify OTP. Please try again.', 'error');
          }
      },
      (error) => console.error('Error verifying email OTP:', error)
    );

    // For demo purposes:
    this.emailVerified = true;
    this.emailOtpSent = false;
    if (this.emailTimerInterval) clearInterval(this.emailTimerInterval);
    this.checkAndRedirectIfBothVerified();
  }

  /**
   * Send OTP to mobile
   */
  sendMobileOtp(): void {
    if (this.mobileForm.get('mobile')?.invalid) {
      return;
    }

    const mobile = this.mobileForm.get('mobile')?.value;
    console.log('Sending OTP to mobile:', mobile);

    // TODO: Call your API service to send OTP
    this.resumeService.sendOtp(this.token, 1).subscribe( // 1 represents mobile OTP
      (response) => {
        if(response && response.success){
          console.log('Mobile OTP sent successfully:', response);
          Swal.fire('Success', 'OTP sent to your mobile number!', 'success');
          this.mobileOtpSent = true;
          this.startMobileTimer();
        } else {
          console.error('Error sending mobile OTP:', response);
          Swal.fire('Error', 'Failed to send OTP. Please try again.', 'error');
        }
        console.log('Mobile OTP sent successfully:', response);
        //this.mobileOtpSent = true;
        //this.startMobileTimer();
      },
      (error) => console.error('Error sending mobile OTP:', error)
    );

    // For demo purposes:
    this.mobileOtpSent = true;
    this.startMobileTimer();
  }

  /**
   * Verify mobile OTP
   */
  verifyMobileOtp(): void {
    if (this.mobileForm.get('otp')?.invalid) {
      return;
    }

    const mobile = this.mobileForm.get('mobile')?.value;
    const otp = this.mobileForm.get('otp')?.value;

    console.log('Verifying mobile OTP:', { mobile, otp });

    // TODO: Call your API service to verify OTP
    this.resumeService.verifyOtp(this.token, 1, otp).subscribe(
      (response) => {
        if(response && response.success){
          this.mobileVerified = true;
          this.mobileForm.patchValue({ mobile: mobile }, { emitEvent: false });
          Swal.fire('Success', 'Mobile number verified successfully!', 'success');
          this.checkAndRedirectIfBothVerified();
        } else {
          console.error('Error verifying mobile OTP:', response);
          Swal.fire('Error', 'Failed to verify OTP. Please try again.', 'error');
        }
      },
      (error) => console.error('Error verifying mobile OTP:', error)
    );

    // For demo purposes:
    this.mobileVerified = true;
    this.mobileOtpSent = false;
    if (this.mobileTimerInterval) clearInterval(this.mobileTimerInterval);
    this.checkAndRedirectIfBothVerified();
  }

  /**
   * Start countdown timer for email OTP resend
   */
  private startEmailTimer(): void {
    this.emailOtpTimer = 60; // 60 seconds

    if (this.emailTimerInterval) clearInterval(this.emailTimerInterval);

    this.emailTimerInterval = setInterval(() => {
      this.emailOtpTimer--;
      if (this.emailOtpTimer <= 0) {
        clearInterval(this.emailTimerInterval);
        this.emailOtpTimer = 0;
      }
    }, 1000);
  }

  /**
   * Start countdown timer for mobile OTP resend
   */
  private startMobileTimer(): void {
    this.mobileOtpTimer = 60; // 60 seconds

    if (this.mobileTimerInterval) clearInterval(this.mobileTimerInterval);

    this.mobileTimerInterval = setInterval(() => {
      this.mobileOtpTimer--;
      if (this.mobileOtpTimer <= 0) {
        clearInterval(this.mobileTimerInterval);
        this.mobileOtpTimer = 0;
      }
    }, 1000);
  }
  /**
   * Check if both email and mobile are verified, redirect to login
   */
  private checkAndRedirectIfBothVerified(): void {
    if (this.emailVerified && this.mobileVerified) {
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 1500); // Delay redirect to show success message
    }
  }

  decodeToken(token: string): void {
    this.resumeService.verifyToken(token).subscribe({
      next: (response:any) => {
        if(response && response.success){
          this.userData = response.user;
          console.log('Decoded User Data:', this.userData.email);
          this.emailForm.patchValue({
          email: this.userData?.email || ''
          });
          this.mobileForm.patchValue({
            mobile: this.userData?.mobile || ''
          });
        } else {
          console.error('Token verification failed:', response);
        }
      },
      error: (error:any) => {
        console.error('Token verification failed:', error);
      }
    });
  }
}
