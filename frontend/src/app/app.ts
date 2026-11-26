import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AppBootstrapService } from './core/bootstrap';
import { BootstrapOverlayComponent } from './core/bootstrap/bootstrap-overlay.component';

@Component({
  imports: [RouterOutlet, BootstrapOverlayComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly bootstrap = inject(AppBootstrapService);

  ngOnInit(): void {
    void this.bootstrap.start();
  }
}
