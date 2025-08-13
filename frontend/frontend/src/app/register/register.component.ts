import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class RegisterComponent {
  username = '';
  password = '';
  message = '';
  messageColor = 'green';

  constructor(private http: HttpClient) {}

  onRegister() {
    const user = {
      username: this.username,
      password: this.password,
    };

    this.http.post('http://localhost:8080/api/register', user, { responseType: 'text' })
      .subscribe({
        next: (res) => {
          if (res === 'REGISTERED') {
            this.message = 'Inscription réussie !';
            this.messageColor = 'green';
            this.username = '';
            this.password = '';
          } else if (res === 'USER_ALREADY_EXISTS') {
            this.message = 'Ce nom d\'utilisateur existe déjà.';
            this.messageColor = 'red';
          } else {
            this.message = 'Erreur inconnue.';
            this.messageColor = 'red';
          }
        },
        error: () => {
          this.message = 'Erreur serveur, réessayez plus tard.';
          this.messageColor = 'red';
        }
      });
  }
}
