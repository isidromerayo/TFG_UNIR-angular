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
  // F6: iniciar con null (un objeto vacio es truthy y pintaba
  // "Valoracion /5 / Fecha " con huecos y "Curso de ," en error)
  valoracion:any = null;
  curso: any = null;
  alumno:any = null;
  cargando = true;
  error = false;
  private pendientes = 0;
  private fallones = 0;

  private alTerminar(): void {
    this.pendientes -= 1;
    if (this.pendientes <= 0) {
      this.cargando = false;
      this.error = this.fallones === 3;
    }
  }

  cargar(): void {
    this.pendientes = 3;
    this.fallones = 0;
    this.cargando = true;
    this.error = false;
    this.service.getValoracionPorId(this.id).subscribe({
      next: (respuesta): void => { this.valoracion = respuesta; },
      error: (err) => {
        console.error(err)
        this.fallones += 1;
        this.alTerminar()
      },
      complete: () => this.alTerminar()
    })
    this.service.getValoracionPorIdCurso(this.id).subscribe({
      next: (respuesta): void => { this.curso = respuesta; },
      error: (err) => {
        console.error(err)
        this.fallones += 1;
        this.alTerminar()
      },
      complete: () => this.alTerminar()
    })
    this.service.getValoracionPorIdUsuario(this.id).subscribe({
      next: (respuesta): void => { this.alumno = respuesta; },
      error: (err) => {
        console.error(err)
        this.fallones += 1;
        this.alTerminar()
      },
      complete: () => this.alTerminar()
    })
  }

  constructor(private readonly service: ValoracionService, private readonly _route: ActivatedRoute, private readonly _router: Router) {
  }

  ngOnInit() {
    this._route.params.subscribe((params: Params) => {
      this.id = params['id'];
      this.cargar();
    })
  }
}
