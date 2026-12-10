import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HomeService } from 'src/app/services/home.service';
import { SliderComponent } from '../slider/slider.component';
import { FormatoMonedaPipe, FormatoFechaPipe } from 'src/app/utils/format.pipes';

@Component({
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.css'],
    standalone: true,

    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [CommonModule, RouterModule, FormatoMonedaPipe, FormatoFechaPipe, SliderComponent]
})

export class HomeComponent {
    home=true;
    cursos:any[] = [];
    opiniones:any[] = [];
    actualizaciones:any[] = [];

    // F2.13 (M14): estados cargando/error/vacio por seccion
    cargandoCursos = true;
    errorCursos = false;
    cargandoOpiniones = true;
    errorOpiniones = false;
    cargandoActualizaciones = true;
    errorActualizaciones = false;

    constructor(public servicio: HomeService) {
      this.cargarCursos();
      this.cargarOpiniones();
      this.cargarActualizaciones();
    }

    cargarCursos(): void {
      this.cargandoCursos = true;
      this.errorCursos = false;
      this.servicio.getCursosDestacadosPortada().subscribe({
        next: (respuesta): void => { this.cursos = respuesta; },
        error: (_err) => {
          this.errorCursos = true;
          this.cargandoCursos = false;
        },
        complete: () => { this.cargandoCursos = false; }
      })
    }

    cargarOpiniones(): void {
      this.cargandoOpiniones = true;
      this.errorOpiniones = false;
      this.servicio.getOpinionesCursosPortada().subscribe({
        next: (respuesta): void => { this.opiniones = respuesta; },
        error: (_err) => {
          console.error("getOpinionesCursosPortada")
          this.errorOpiniones = true;
          this.cargandoOpiniones = false;
        },
        complete: () => { this.cargandoOpiniones = false; }
      })
    }

    cargarActualizaciones(): void {
      this.cargandoActualizaciones = true;
      this.errorActualizaciones = false;
      this.servicio.getCursosUltimasPortada().subscribe({
        next: (respuesta): void => { this.actualizaciones = respuesta; },
        error: (err) => {
          console.error(err)
          this.errorActualizaciones = true;
          this.cargandoActualizaciones = false;
        },
        complete: () => { this.cargandoActualizaciones = false; }
      })
    }

  /** F5.11: *ngFor con trackBy por id (evita recrear filas en cada CD). */
  trackById(_i: number, item: any): number | string {
    return item?.id ?? item?.curso?.id ?? _i;
  }
}
