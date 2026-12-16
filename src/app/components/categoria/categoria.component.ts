import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Params, Router } from '@angular/router';
import { CategoriaService } from 'src/app/services/categoria.service';
import { FormatoMonedaPipe, FormatoFechaPipe } from 'src/app/utils/format.pipes';

@Component({
    selector: 'app-categoria',
    templateUrl: './categoria.component.html',
    styleUrls: ['./categoria.component.css'],
    standalone: true,

    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [CommonModule, RouterModule, FormatoMonedaPipe, FormatoFechaPipe]
})
export class CategoriaComponent implements OnInit {

  categoria: any = {};
  categoria_cursos: any[] = [];
  // F6: el error de red no debe presentarse como "Sin cursos en esta categoria"
  cargando = true;
  errorCursos = false;

  constructor(public readonly servicio: CategoriaService, private readonly _route: ActivatedRoute, private readonly _router: Router) {

  }
  ngOnInit() {
    this._route.params.subscribe((params: Params) => {
      const id = params['id'];
      this.servicio.getCategoriaId(id).subscribe({
        next: (respuesta): void => {
          this.categoria = respuesta
        },
        error: (err) => { console.error(err) }
      });
      this.cargando = true;
      this.errorCursos = false;
      this.servicio.getCategoriaIdCursos(id).subscribe({
        next: (respuesta): void => {
          this.categoria_cursos = respuesta
        },
        error: (err) => {
          console.error(err)
          this.errorCursos = true;
        },
        complete: () => { this.cargando = false; }
      });
    })
  }

  /** F5.11: *ngFor con trackBy por id (evita recrear filas en cada CD). */
  trackById(_i: number, item: any): number | string {
    return item?.id ?? item?.curso?.id ?? _i;
  }
}
