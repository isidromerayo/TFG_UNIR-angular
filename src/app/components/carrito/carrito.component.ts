import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import { CarritoService } from 'src/app/services/carrito.service';
import { take } from 'rxjs';
import Swal from 'sweetalert2';
import { FormatoMonedaPipe, FormatoFechaPipe } from 'src/app/utils/format.pipes';

@Component({
    selector: 'app-carrito',
    templateUrl: './carrito.component.html',
    styleUrls: ['./carrito.component.css'],
    standalone: true,

    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [CommonModule, RouterModule, FormatoMonedaPipe, FormatoFechaPipe]
})
export class CarritoComponent {

  myCart$ = this.carrito.myCart$

  constructor(public carrito: CarritoService,private readonly servicioLogin:AuthService, private readonly route: ActivatedRoute, private readonly router: Router){
  }

  emptyCarritoCursos():boolean {
    return this.carrito.isEmpty()
  }
  totalCosteCursos():number{
    const result = this.carrito.totalCart()
    return result;
  }

  // F2.12 (M8): la baja del carrito se confirma antes de mutar el store.
  eliminarCurso(item:any):void {
    void Swal.fire({
      title: `¿Quitar \u201C${item.titulo}\u201D del carrito?`,
      showCancelButton: true,
      confirmButtonText: 'Quitar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.carrito.deleteCurso(item.id)
      }
    });
  }

  comprar() {
    if(this.servicioLogin.isLoginUser()) {
      if (this.carrito.hasItems()) {
        Swal.fire({
          title: '¿Estás seguro de realizar la compra?',
          text: "No se puede deshacer",
          icon: "question",
          showCancelButton: true,
          focusCancel: true
        }).then((result) => {
          if (result.isConfirmed) {
            // take(1): tras clean() el BehaviorSubject emite [] y, sin completar,
            // relanzaría la compra en bucle indefinidamente.
            this.carrito.myCart$.pipe(take(1)).subscribe(cursos => {
              if (cursos.length === 0) {
                return;
              }
              this.carrito.comprarCursos(cursos).subscribe({
                next: () => {
                  this.carrito.clean();
                  void this.router.navigate(["/mis-cursos"]);
                  void Swal.fire('Compra', 'Procesada la compra correctamente');
                },
                error: () => {
                  void Swal.fire('Compra', 'No se ha podido procesar la compra', 'error');
                }
              });
            });
          }
        }).catch((_error) => {
          // Error handling - silently fail
        });
      } else {
        void Swal.fire('Compra','El carrito está vacío');
      }
    }
    else {
      void Swal.fire('Compra','Debe estar logeado para realizar la compra');
      void this.router.navigate(["/acceso"])
    }
  }

  /** F5.11: *ngFor con trackBy por id (evita recrear filas en cada CD). */
  trackById(_i: number, item: any): number | string {
    return item?.id ?? item?.curso?.id ?? _i;
  }
}
