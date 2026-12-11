import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AuthService } from 'src/app/services/auth.service';
import { UsuarioService } from 'src/app/services/usuario.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-mis-cursos',
  templateUrl: './mis-cursos.component.html',
  styleUrls: ['./mis-cursos.component.css'],
  standalone: true,

  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule]
})
export class MisCursosComponent implements OnInit {

  cursos: any[] = [];
  // F6: sin handler de error, un fallo se mostraba como "no tienes cursos"
  cargando = true;
  error = false;

  constructor(private readonly usuarioService: UsuarioService, private readonly authService: AuthService) { }

  ngOnInit(): void {
    this.cargar()
  }

  cargar(): void {
    const usuario = this.authService.getUser();
    if (!usuario) {
      this.cargando = false;
      return;
    }
    this.cargando = true;
    this.error = false;
    this.usuarioService.getCursos(usuario.id).subscribe({
      next: (cursos): void => { this.cursos = cursos; },
      error: (err): void => {
        console.error(err);
        this.error = true;
      },
      complete: () => { this.cargando = false; }
    });
  }


  /** F5.11: *ngFor con trackBy por id (evita recrear filas en cada CD). */
  trackById(_i: number, item: any): number | string {
    return item?.id ?? item?.curso?.id ?? _i;
  }
}
