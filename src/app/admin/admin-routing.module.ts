import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { SearchCandidateComponent } from './search-candidate/search-candidate.component';
import { SelectedCandidateComponent } from './selected-candidate/selected-candidate.component';
import { AdminLayoutComponent } from './admin-layout/admin-layout.component';
const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'search-candidate', component: SearchCandidateComponent },
      { path: 'selected-candidate', component: SelectedCandidateComponent }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
