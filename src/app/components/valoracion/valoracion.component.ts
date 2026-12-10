import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Params, Router } from '@angular/router';
import { ValoracionService } from 'src/app/services/valoracion.service';
import { FormatoMonedaPipe, FormatoFechaPipe } from 'src/app/utils/format.pipes';

@Component({
    selector: 'app-valoracion',
    templateUrl: './valoracion.component.html',
    styleUrls: ['./valoracion.component.css'],
    standalone: true,

    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [CommonModule, RouterModule, FormatoMonedaPipe, FormatoFechaPipe]
})

export class ValoracionComponent implements OnInit {

  id:number = {} as number;
  valoracion:any = {} as any;
  curso: any = {} as any;
  alumno:any={} as any;

  constructor(private readonly service: ValoracionService, private readonly _route: ActivatedRoute, private readonly _router: Router) {
  }

  ngOnInit() {
    this._route.params.subscribe((params: Params) => {
      this.id = params['id'];
      this.service.getValoracionPorId(this.id).subscribe({
        next: (respuesta): void => {
          this.valoracion = respuesta
        },
        error: (err) => { console.error(err) }
      })
      this.service.getValoracionPorIdCurso(this.id).subscribe({
        next: (respuesta): void => {
          this.curso = respuesta
        },
        error: (err) => { console.error(err) }
      })
      this.service.getValoracionPorIdUsuario(this.id).subscribe({
        next: (respuesta): void => {
          this.alumno = respuesta;
        },
        error: (err) => { console.error(err) }
      })
    })
  }
}
