import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
    <p>login works!</p>
    <div class="login">
      <h2>Login</h2>
      <form (submit)="onLogin()">
        <input
          type="email"
          [(ngModel)]="email"
          name="email"
          placeholder="Email"
          required
        />
        <input
          type="password"
          [(ngModel)]="password"
          name="password"
          placeholder="Password"
          required
        />
        <button type="submit">Se connecter</button>
      </form>

      <p>
        Pas encore inscrit ?
        <a (click)="onRegister()" style="cursor:pointer; color:blue;">Créer un compte</a>
      </p>

      <p *ngIf="loginFailed" style="color: red;">Identifiants incorrects</p>
    </div>
  `
})
export class LoginComponent {
  email = '';
  password = '';
  loginFailed = false;

  constructor(private http: HttpClient, private router: Router) {}

  onLogin() {
    this.loginFailed = false;
    const body = { username: this.email, password: this.password };

    this.http.post('http://localhost:8080/api/login', body, { responseType: 'text' })
      .subscribe({
        next: (res) => {
          if (res === 'SUCCESS') {
            this.router.navigate(['/hello'], { queryParams: { name: this.email } });
          } else {
            this.loginFailed = true;
          }
        },
        error: () => {
          this.loginFailed = true;
        }
      });
  }

  onRegister() {
    this.router.navigate(['/register']);
  }
}
