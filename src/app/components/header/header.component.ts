import { Component, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { UsuarioAuth } from 'src/app/model/usuario-auth';
import { HomeService } from 'src/app/services/home.service';
import Swal from 'sweetalert2';
import { AuthService } from 'src/app/services/auth.service';

@Component({
    selector: 'app-header',
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.css'],
    standalone: true,

    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [CommonModule, RouterModule]
})
export class HeaderComponent implements OnDestroy {

  categorias:any[] = [];

  usuario_auth: UsuarioAuth = {} as UsuarioAuth;

  // F2.1 (design D2): el estado del menu movil vive en el componente; el
  // vendor (assets/js/main.js) en Angular nunca llega a bindar el toggle
  // (se binda en DOMContentLoaded, antes del bootstrap del SPA), por lo que
  // stopImmediatePropagation es solo un seguro si ese orden cambia.
  navAbierto = false;

  // F6: estado de los submenus del drawer (el JS vendido nunca binda en el SPA)
  sub: Record<string, boolean> = {};

  toggleSubmenu(event: MouseEvent, clave: string): void {
    if (!window.matchMedia('(max-width: 1279px)').matches) {
      return; // escritorio: hover/:focus-within CSS
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    this.sub = { ...this.sub, [clave]: !this.sub[clave] };
  }

  private readonly navSub: Subscription;

  constructor(public servicio: HomeService, private readonly servicioLogin: AuthService, private readonly router: Router) {
    servicio.getCategoriasPortada().subscribe({
      next: (respuesta): void =>  {
          this.categorias = respuesta
      },
    })
    document.addEventListener('keydown', this.aoEscape);
    // Al navegar, cerrar el panel movil abierto.
    this.navSub = router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => this.cerrarNav());
  }

  ngOnDestroy(): void {
    this.navSub.unsubscribe();
    document.removeEventListener('keydown', this.aoEscape);
  }

  private readonly aoEscape = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.navAbierto) {
      this.cerrarNav();
    }
  };

  toggleNav(event: MouseEvent): void {
    event.preventDefault();
    event.stopImmediatePropagation();
    this.navAbierto = !this.navAbierto;
    document.body.classList.toggle('mobile-nav-active', this.navAbierto);
  }

  private cerrarNav(): void {
    if (this.navAbierto) {
      this.navAbierto = false;
      document.body.classList.remove('mobile-nav-active');
    }
    this.sub = {};
  }

  isLogin() {
    return localStorage.getItem('isLoggedIn') == 'true';
  }

  // F2.9 (M7): cerrar sesion requiere confirmacion explicita.
  logout(): void {
    void Swal.fire({
      title: '¿Cerrar sesión?',
      showCancelButton: true,
      confirmButtonText: 'Cerrar sesión',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }
      this.servicioLogin.logout()
      void Swal.fire('Acceso','Cierre de sesión correcta');
      void this.router.navigate(["/home"])
    });
  }

  /** F5.11: *ngFor con trackBy por id (evita recrear filas en cada CD). */
  trackById(_i: number, item: any): number | string {
    return item?.id ?? item?.curso?.id ?? _i;
  }
}
