import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-hello',
  template: `<h2>{{ message }}</h2>`
})
export class HelloComponent {
  message = '';

  constructor(private route: ActivatedRoute, private http: HttpClient) {
    const name = this.route.snapshot.queryParamMap.get('name');
    this.http.get(`http://localhost:8080/api/hello?name=${name}`, { responseType: 'text' }).subscribe(
      res => this.message = res
    );
  }
}
