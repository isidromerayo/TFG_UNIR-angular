import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css'],
    standalone: true,

    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterModule, HeaderComponent, FooterComponent, CommonModule]
})
export class AppComponent {
  title = 'frontend-angular';
}
