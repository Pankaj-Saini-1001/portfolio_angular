import { Component, inject, signal } from '@angular/core';
import { ThemeService } from '../../services/theme.service';
@Component({
  selector: 'app-nav',
  standalone: true,
  templateUrl: './nav.component.html',
  styleUrl: './nav.component.css'
})
export class NavComponent {
  readonly theme = inject(ThemeService);
  readonly open = signal(false);
  readonly sections = ['Projects', 'About', 'Experience', 'Skills', 'Contact'];
}
