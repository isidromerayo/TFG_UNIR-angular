import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Params, Router } from '@angular/router';
import { CursoService } from 'src/app/services/curso.service';
import { FormatoMonedaPipe } from 'src/app/utils/format.pipes';

@Component({
    selector: 'app-busqueda',
    templateUrl: './busqueda.component.html',
    styleUrls: ['./busqueda.component.css'],
    standalone: true,

    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [CommonModule, RouterModule, FormatoMonedaPipe]
})
export class BusquedaComponent implements OnInit {

  cursos: any[] = [];
  query_string = '';
  // F6: el fallo no debe verse como "no hay resultados"
  cargando = true;
  error = false;

  constructor(private readonly service: CursoService, private readonly _route: ActivatedRoute, private readonly _router: Router) {
  }

  ngOnInit() {
    this._route.params.subscribe((params: Params) => {
      this.query_string = params['search'];
      this.cargando = true;
      this.error = false;
      this.service.search(this.query_string).subscribe({
        next: (respuesta): void => {
          this.cursos = respuesta
        },
        error: (err) => {
          console.error(err)
          this.error = true;
        },
        complete: () => { this.cargando = false; }
      })
    })
  }


  /** F5.11: *ngFor con trackBy por id (evita recrear filas en cada CD). */
  trackById(_i: number, item: any): number | string {
    return item?.id ?? item?.curso?.id ?? _i;
  }
}
