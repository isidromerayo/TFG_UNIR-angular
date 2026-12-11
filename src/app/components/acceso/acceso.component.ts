import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LoginUsuario } from 'src/app/model/login-usuario';
import { UsuarioAuth } from 'src/app/model/usuario-auth';
import { AuthService } from 'src/app/services/auth.service';
import { authErrorMessage } from 'src/app/utils/api-error';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-acceso',
    templateUrl: './acceso.component.html',
    styleUrls: ['./acceso.component.css'],
    standalone: true,

    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [CommonModule, RouterModule, FormsModule]
})
export class AccesoComponent {

  login_usuario: LoginUsuario =  {} as LoginUsuario;

  usuario_auth: UsuarioAuth = {} as UsuarioAuth;

  // F3.3/F3.4: errores inline + bloqueo de doble-submit durante la peticion
  submitted = false;
  enviando = false;

  constructor(private readonly servicioLogin:AuthService, private readonly router:Router ) {

  }

  loginUsuario(formulario?: any) {
    if (formulario?.form?.invalid) {
      this.submitted = true;
      const primerInvalido = formulario.form.controls?.email?.invalid ? 'inputEmail' : 'inputPassword'
      setTimeout(() => document.getElementById(primerInvalido)?.focus())
      return
    }
    if (this.enviando) {
      return
    }
    this.enviando = true;
    this.servicioLogin.login(this.login_usuario).subscribe({
      next: (respuesta) => {
        this.enviando = false;
        this.submitted = false;
        this.usuario_auth = respuesta;
        this.servicioLogin.register(respuesta)
        // mensaje de OK y redireccionar a parte privada
        void Swal.fire('Acceso','Sesión iniciada correctamente');
        void this.router.navigate(["/mis-cursos"])
      },
      error: (err) => {
        this.enviando = false;
        // mensaje de ERROR según el estado HTTP (401 credenciales, 429 límite de intentos…)
        void Swal.fire('Problemas acceso', authErrorMessage(err), 'error');
      }
    })


  }
}
