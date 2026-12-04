import { Component,OnInit  } from '@angular/core';
import { AdminServicesService } from '../admin-services.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-search-candidate',
  templateUrl: './search-candidate.component.html',
  styleUrls: ['./search-candidate.component.scss']
})
export class SearchCandidateComponent implements OnInit {
  searchForm: FormGroup;
  jobs: any[] = [];
  searchResults: any[] = [];
  searchError = '';
  loading = false;
  selectedCandidate: any = null;
  selectedCandidateIds: any[] = [];

  constructor(private adminService: AdminServicesService, private fb: FormBuilder) {
    this.searchForm = this.fb.group({
      job: ['', Validators.required],
      experience: ['', Validators.required],
      skills: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.loadJobs();
  }

  loadJobs() {
    this.adminService.getJobs().subscribe(
      (response) => {
        console.log('Jobs loaded successfully:', response);
        if (response && response.jobs) {
          this.jobs = response.jobs;
          console.log(this.jobs, 'Jobs stored in component state');
        } else {
          console.warn('No jobs found in response:', response);
        }
      },
      (error) => {
        console.error('Error loading jobs:', error);
      }
    );
  }

  onSearch() {
    if (this.searchForm.valid) {
      const searchCriteria = this.searchForm.value;
      this.loading = true;
      this.searchError = '';
      this.searchResults = [];

      console.log('Search criteria:', searchCriteria);
      this.adminService.searchCandidates(searchCriteria).subscribe(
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
    } else {
      console.warn('Search form is invalid');
      this.searchError = 'Please complete all search fields.';
    }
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

  isSelected1(candidate: any): boolean {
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
isSelected(candidate: any): boolean {
  const id = this.getCandidateId(candidate);

  return this.selectedCandidateIds.some(
    item => item.resumeId === id
  );
}
  toggleSelectAll1(checked: boolean) {
    if (checked) {
      this.selectedCandidateIds = this.searchResults
        .map((candidate) => this.getCandidateId(candidate))
        .filter((id) => id !== null);
    } else {
      this.selectedCandidateIds = [];
    }
  }
toggleSelectAll(checked: boolean) {
  if (checked) {
    this.selectedCandidateIds = this.searchResults.map(candidate => ({
      resumeId: this.getCandidateId(candidate),
      matchedSkills: candidate.matchedSkills,
      matchedPercentage: candidate.matchedPercentage
    }));
  } else {
    this.selectedCandidateIds = [];
  }
}
  toggleSelection1(candidate: any) {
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
toggleSelection(candidate: any) {
  const id = this.getCandidateId(candidate);
  console.log('Toggling selection for candidate ID:', candidate.matchedSkills, candidate.matchedPercentage);
  const index = this.selectedCandidateIds.findIndex(
    item => item.resumeId === id
  );

  if (index === -1) {
    this.selectedCandidateIds.push({
      resumeId: id,
      matchedSkills: candidate.matchedSkills,
      matchedPercentage: candidate.matchPercentage,
      candidateName: candidate.name,
      email: candidate.email,
      mobile: candidate.mobile,
      experience: candidate.experience,
      candidateStatus:1
    });
  } else {
    this.selectedCandidateIds.splice(index, 1);
  }
  console.log('Current selected candidate IDs:', this.selectedCandidateIds);
}
  selectCandidates() {
    console.log('Selected candidate IDs:', this.selectedCandidateIds);
    //() Add your selection logic here, e.g. emit selected IDs or call a backend endpoint.
    if (this.selectedCandidateIds.length > 0) {
      // Perform the selection logic with enriched candidate data
      const candidateDetails = this.selectedCandidateIds.map(selected => {
        const candidate = this.searchResults.find(c => this.getCandidateId(c) === selected.resumeId);
        return {
          resumeId: selected.resumeId,
          matchedSkills: selected.matchedSkills,
          matchedPercentage: selected.matchedPercentage,
          name: candidate?.name,
          email: candidate?.email,
          mobile: candidate?.mobile,
          experience: candidate?.experience
        };
      });

      const param = {
        resumeIds: candidateDetails,
        resumeStatus: 1
      };
      this.adminService.updateCandidate(param).subscribe(
        (response) => {
          console.log('Candidates updated successfully:', response);
          Swal.fire('Success', 'Candidates updated successfully!', 'success');
          this.searchForm.reset();
          this.searchResults = [];
          this.selectedCandidateIds = [];
          // Handle success response, e.g., show a success message or update the UI
        },
        (error) => {
          console.error('Error updating candidates:', error);
          // Handle error response, e.g., show an error message
        }
      );
    }
  }

  openKeyPoints(candidate: any) {
    this.selectedCandidate = candidate;
  }

  closeModal() {
    this.selectedCandidate = null;
  }

}
