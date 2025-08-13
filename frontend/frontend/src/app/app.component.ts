import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgChartsModule } from 'ng2-charts';
import { ShortenIdPipe } from './pipes/shorten-id.pipe';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet,NgChartsModule,ShortenIdPipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'frontend';
}
