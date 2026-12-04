// import { Component,OnInit  } from '@angular/core';
// import { AdminServicesService } from '../admin-services.service';
// import { FormBuilder, FormGroup, Validators } from '@angular/forms';

// @Component({
//   selector: 'app-selected-candidate',
//   templateUrl: './selected-candidate.component.html',
//   styleUrls: ['./selected-candidate.component.scss']
// })
// export class SelectedCandidateComponent implements OnInit{
//   constructor(private adminService: AdminServicesService, private fb: FormBuilder){
//   }
//   jobs: any[] = [];
//   searchResults: any[] = [];
//   searchError = '';
//   loading = false;
//   selectedCandidate: any = null;
//   selectedCandidateIds: any[] = [];

//  ngOnInit(): void {
//    this.loadSelectedCandidates();
//  }
//  loadSelectedCandidates()
//  {
//   this.adminService.sortlistCandidates({candidateStatus:1}).subscribe(
//         (response: any) => {
//           console.log('Candidates found:', response);
//           this.loading = false;

//           if (Array.isArray(response)) {
//             this.searchResults = response;
//           } else if (response && Array.isArray(response.candidates)) {
//             this.searchResults = response.candidates;
//           } else if (response && (response.name || response.email || response.mobile)) {
//             this.searchResults = [response];
//           } else {
//             this.searchError = 'No candidate results found.';
//           }
//           this.selectedCandidateIds = [];
//         },
//         (error: any) => {
//           this.loading = false;
//           this.searchError = 'Error searching candidates.';
//           console.error('Error searching candidates:', error);
//         }
//       );
//  }
 
//   getSkillList(value: string | string[]): string[] {
//     if (!value) {
//       return [];
//     }
//     if (Array.isArray(value)) {
//       return value.map((skill) => `${skill}`.trim()).filter((skill) => !!skill);
//     }
//     return `${value}`
//       .split(',')
//       .map((skill) => skill.trim())
//       .filter((skill) => !!skill);
//   }

//   getCandidateId(candidate: any): any {
//     return candidate.id ?? candidate._id ?? candidate.email ?? null;
//   }

//   isSelected(candidate: any): boolean {
//     const id = this.getCandidateId(candidate);
//     return id !== null && this.selectedCandidateIds.includes(id);
//   }

//   isAllSelected(): boolean {
//     if (!this.searchResults.length) {
//       return false;
//     }
//     return this.searchResults.every((candidate) => {
//       const id = this.getCandidateId(candidate);
//       return id !== null && this.selectedCandidateIds.includes(id);
//     });
//   }

//   toggleSelectAll(checked: boolean) {
//     if (checked) {
//       this.selectedCandidateIds = this.searchResults
//         .map((candidate) => this.getCandidateId(candidate))
//         .filter((id) => id !== null);
//     } else {
//       this.selectedCandidateIds = [];
//     }
//   }

//   toggleSelection(candidate: any) {
//     const id = this.getCandidateId(candidate);
//     if (id === null) {
//       return;
//     }

//     const index = this.selectedCandidateIds.indexOf(id);
//     if (index === -1) {
//       this.selectedCandidateIds.push(id);
//     } else {
//       this.selectedCandidateIds.splice(index, 1);
//     }
//   }
//    closeModal() {
//     this.selectedCandidate = null;
//   }
//   selectCandidates() {
//     console.log('Selected candidate IDs:', this.selectedCandidateIds);
//     //() Add your selection logic here, e.g. emit selected IDs or call a backend endpoint.
//     if (this.selectedCandidateIds.length > 0) {
//       // Perform the selection logic
//       const param ={
//         resumeIds:this.selectedCandidateIds,
//         resumeStatus:1
//       }
//       this.adminService.updateCandidate(param).subscribe(
//         (response) => {
//           console.log('Candidates updated successfully:', response);
//           // Handle success response, e.g., show a success message or update the UI
//         },
//         (error) => {
//           console.error('Error updating candidates:', error);
//           // Handle error response, e.g., show an error message
//         }
//       );
//     }
//   }

//   openKeyPoints(candidate: any) {
//     this.selectedCandidate = candidate;
//   }

// }
import { Component,OnInit  } from '@angular/core';
import { AdminServicesService } from '../admin-services.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-selected-candidate',
  templateUrl: './selected-candidate.component.html',
  styleUrls: ['./selected-candidate.component.scss']
})
export class SelectedCandidateComponent implements OnInit{
  constructor(private adminService: AdminServicesService, private fb: FormBuilder){
  }
  jobs: any[] = [];
  searchResults: any[] = [];
  searchError = '';
  loading = false;
  selectedCandidate: any = null;
  selectedCandidateIds: any[] = [];
  selectedCandidatesForSchedule: any[] = [];
  interviewScheduleMap: { [candidateId: string]: { date: string; time: string } } = {};
  showScheduleModal = false;
  showSchedulePreview = false;
  interviewSchedulePreview: any[] = [];

 ngOnInit(): void {
   this.loadSelectedCandidates();
 }
 loadSelectedCandidates()
 {
  this.adminService.sortlistCandidates({candidateStatus:1}).subscribe(
        (response: any) => {
          console.log('Candidates found:', response);
          this.loading = false;

          if (Array.isArray(response)) {
            this.searchResults = response;
          } else if (response && Array.isArray(response.candidates)) {
            this.searchResults = response.candidates;
          } else if (response && (response.name || response.email || response.mobile)) {
            this.searchResults = [response];
          } else {
            this.searchError = 'No candidate results found.';
          }
          this.selectedCandidateIds = [];
        },
        (error: any) => {
          this.loading = false;
          this.searchError = 'Error searching candidates.';
          console.error('Error searching candidates:', error);
        }
      );
 }
 
  getSkillList(value: string | string[]): string[] {
    if (!value) {
      return [];
    }
    if (Array.isArray(value)) {
      return value.map((skill) => `${skill}`.trim()).filter((skill) => !!skill);
    }
    return `${value}`
      .split(',')
      .map((skill) => skill.trim())
      .filter((skill) => !!skill);
  }

  getCandidateId(candidate: any): any {
    return candidate.id ?? candidate._id ?? candidate.email ?? null;
  }

  isSelected(candidate: any): boolean {
    const id = this.getCandidateId(candidate);
    return id !== null && this.selectedCandidateIds.includes(id);
  }

  isAllSelected(): boolean {
    if (!this.searchResults.length) {
      return false;
    }
    return this.searchResults.every((candidate) => {
      const id = this.getCandidateId(candidate);
      return id !== null && this.selectedCandidateIds.includes(id);
    });
  }

  toggleSelectAll(checked: boolean) {
    if (checked) {
      this.selectedCandidateIds = this.searchResults
        .map((candidate) => this.getCandidateId(candidate))
        .filter((id) => id !== null);
    } else {
      this.selectedCandidateIds = [];
    }
  }

  toggleSelection(candidate: any) {
    const id = this.getCandidateId(candidate);
    if (id === null) {
      return;
    }

    const index = this.selectedCandidateIds.indexOf(id);
    if (index === -1) {
      this.selectedCandidateIds.push(id);
    } else {
      this.selectedCandidateIds.splice(index, 1);
    }
  }
   closeModal() {
    this.selectedCandidate = null;
  }
  selectCandidates() {
    if (!this.selectedCandidateIds.length) {
      return;
    }

    this.selectedCandidatesForSchedule = this.searchResults.filter((candidate) => {
      const id = this.getCandidateId(candidate);
      return id !== null && this.selectedCandidateIds.includes(id);
    });

    if (this.selectedCandidatesForSchedule.length > 0) {
      this.interviewScheduleMap = {};
      this.interviewSchedulePreview = [];
      this.showSchedulePreview = false;
      this.showScheduleModal = true;
    }
  }

  closeScheduleModal() {
    this.showScheduleModal = false;
    this.showSchedulePreview = false;
    this.interviewSchedulePreview = [];
  }

  setScheduleDate(candidate: any, date: string) {
    const id = this.getCandidateId(candidate);
    if (id === null) {
      return;
    }
    const key = String(id);
    this.interviewScheduleMap[key] = {
      date,
      time: this.interviewScheduleMap[key]?.time || '',
    };
  }

  setScheduleTime(candidate: any, time: string) {
    const id = this.getCandidateId(candidate);
    if (id === null) {
      return;
    }
    const key = String(id);
    this.interviewScheduleMap[key] = {
      date: this.interviewScheduleMap[key]?.date || '',
      time,
    };
  }

  allSchedulesValid(): boolean {
    if (!this.selectedCandidatesForSchedule.length) {
      return false;
    }
    return this.selectedCandidatesForSchedule.every((candidate) => {
      const id = this.getCandidateId(candidate);
      if (id === null) {
        return false;
      }
      const schedule = this.interviewScheduleMap[String(id)];
      return !!schedule?.date && !!schedule?.time;
    });
  }

  scheduleInterview() {
    if (!this.selectedCandidateIds.length || !this.allSchedulesValid()) {
      return;
    }

    this.interviewSchedulePreview = this.selectedCandidatesForSchedule.map((candidate) => {
      const id = this.getCandidateId(candidate);
      const schedule = id !== null ? this.interviewScheduleMap[String(id)] || { date: '', time: '' } : { date: '', time: '' };
      return {
        resumeId: candidate.resumeId ?? null,
        candidateId: id,
        candidateName: candidate.candidateName || candidate.name,
        email: candidate.email,
        mobile: candidate.mobile,
        matchPercent: candidate.matchPercent,
        interviewDate: schedule.date,
        interviewTime: schedule.time,
      };
    });

    this.showSchedulePreview = true;
  }

  submitSchedule() {
    if (!this.interviewSchedulePreview.length) {
      return;
    }

    const param = {
      resumeIds: this.selectedCandidateIds,
      resumeStatus: 1,
      interviewSchedules: this.interviewSchedulePreview,
    };

    this.adminService.saveInterview(param).subscribe(
      (response) => {
        if(response && response.success) {
          
        console.log('Interview scheduled successfully:', response);
        this.showScheduleModal = false;
        this.showSchedulePreview = false;
        this.selectedCandidateIds = [];
        this.selectedCandidatesForSchedule = [];
        this.interviewScheduleMap = {};
        this.interviewSchedulePreview = [];
            Swal.fire({
                title: 'Success!',
                text: 'Candidate Saved Successfully!.',
                icon: 'success',
                timer: 2000,
                showConfirmButton: false,
                
              });       
        }
      },
      (error) => {
        console.error('Error scheduling interview:', error);
      }
    );
  }

  openKeyPoints(candidate: any) {
    this.selectedCandidate = candidate;
  }

}

