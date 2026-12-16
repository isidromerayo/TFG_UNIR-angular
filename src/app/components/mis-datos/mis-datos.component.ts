import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';

@Component({
    selector: 'app-mis-datos',
    templateUrl: './mis-datos.component.html',
    styleUrls: ['./mis-datos.component.css'],
    standalone: true,

    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [CommonModule, RouterLink]
})
export class MisDatosComponent {

  // AuthService.getUser() devuelve null sin sesión (o con datos corruptos):
  // el template degrada a "sin sesión" en lugar de reventar.
  usuario: any = null

  constructor(private readonly servicioLogin:AuthService) {
      this.usuario = servicioLogin.getUser()
  }
}
