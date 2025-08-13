import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { HelloComponent } from './hello/hello.component';
import { RegisterComponent } from './register/register.component';
import { InterComponent } from './inter/inter.component';
import { SupportPerformanceComponent } from './dashboard/support-performance/support-performance.component';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'hello', component: HelloComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'inter', component: InterComponent },
  { path: 'performance', component: SupportPerformanceComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
