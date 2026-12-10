import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Usuario } from 'src/app/model/usuario';
import { UsuarioService } from 'src/app/services/usuario.service';
import { ApiError, formatError } from 'src/app/utils/api-error';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-registro',
    templateUrl: './registro.component.html',
    styleUrls: ['./registro.component.css'],
    standalone: true,

    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [CommonModule, RouterModule, FormsModule]
})

export class RegistroComponent {

  /** Límites de contraseña del backend (UsuarioRegistroRequest: @Size(min=8, max=72)). */
  readonly passwordMinLength = 8;
  readonly passwordMaxLength = 72;

  usuario: Usuario = {} as Usuario;
  submitted = false;
  enviando = false;
  message_process = "";

  constructor(public servicio: UsuarioService, private readonly route: ActivatedRoute, private readonly router: Router) {
  }


  onReset(formulario: any): void {
    formulario.form.reset();
    this.submitted = false;
  }

  /** Mensaje legible a partir del error de la API (mapeo compartido en utils/api-error). */
  formatError(err?: ApiError): string {
    return formatError(err);
  }

  /** F3.3: id del primer control invalido, en orden de tabulacion. */
  private primerControlInvalido(formulario: any): string | null {
    const orden: [string, string][] = [
      ['nombre', 'nombre'],
      ['apellidos', 'apellidos'],
      ['email', 'email'],
      ['pass', 'pass'],
    ];
    for (const [control, id] of orden) {
      if (formulario.form.controls?.[control]?.invalid) {
        return id;
      }
    }
    return null;
  }

  crearUsuario(formulario: any) {
    if (formulario.form.status!="VALID") {
      // F3.3/F3.5: nada de alert() nativo; errores inline + foco al primer
      // campo invalido (la regla: submit activo, el usuario descubre que falta).
      this.submitted = true;
      const id = this.primerControlInvalido(formulario)
      if (id) {
        setTimeout(() => document.getElementById(id)?.focus())
        void Swal.fire(
          'Registro incompleto',
          'Revise los campos marcados: todos los obligatorios deben completarse correctamente.',
          'warning'
        )
      }
      return
    }
    if (this.enviando) {
      // F3.3: doble-submit imposible mientras la peticion esta en vuelo
      return
    }
    this.submitted = true;
    this.enviando = true;

    this.servicio.crear(this.usuario).subscribe({
      next: (_respuesta: any): void => {
        this.enviando = false;
        void Swal.fire('Alta', 'Se ha registrado su usuario correctamente, recibirá un correo para confirmar el alta');
        formulario.form.reset();
        this.submitted = false;
        void this.router.navigate(["/acceso"])
      }, error: (err: ApiError) => {
        this.enviando = false;
        void Swal.fire(
          'Alta de usuario',
          'Ha habido problemas con su registro: ' + this.formatError(err),
          'error'
      )
      }
    })
  }
}
