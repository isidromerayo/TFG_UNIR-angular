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

  constructor(private readonly usuarioService: UsuarioService, private readonly authService: AuthService) { }

  ngOnInit(): void {
    const usuario = this.authService.getUser();
    if (usuario) {
      this.usuarioService.getCursos(usuario.id).subscribe(cursos => {
        this.cursos = cursos;
      });
    }
  }


  /** F5.11: *ngFor con trackBy por id (evita recrear filas en cada CD). */
  trackById(_i: number, item: any): number | string {
    return item?.id ?? item?.curso?.id ?? _i;
  }
}
