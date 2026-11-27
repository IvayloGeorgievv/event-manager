import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/components/header/header.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { AuthModalComponent } from './features/auth/components/auth-modal/auth-modal.component';

@Component({
  imports: [RouterOutlet, HeaderComponent, FooterComponent, AuthModalComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('frontend-project');
}
