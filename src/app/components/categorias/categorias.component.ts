import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CategoriaService } from 'src/app/services/categoria.service';

@Component({
    selector: 'app-categorias',
    templateUrl: './categorias.component.html',
    styleUrls: ['./categorias.component.css'],
    standalone: true,

    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [CommonModule, RouterModule]
})
export class CategoriasComponent {

  categorias:any = []

  // F2.13 (M14): el error dejaba la lista en blanco sin señal alguna
  cargando = true;
  error = false;

  constructor(public servicio: CategoriaService){
    this.cargarCategorias()
  }

  cargarCategorias(): void {
    this.cargando = true;
    this.error = false;
    this.servicio.getAllCategorias().subscribe({
      next: (respuesta): void => {
        this.categorias = respuesta;
      },
      error: (err) => {
        console.error(err)
        this.error = true;
        this.cargando = false;
      },
      complete: () => { this.cargando = false; }
    })
  }

  /** F5.11: *ngFor con trackBy por id (evita recrear filas en cada CD). */
  trackById(_i: number, item: any): number | string {
    return item?.id ?? item?.curso?.id ?? _i;
  }
}
