import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Params, Router } from '@angular/router';
import { CursoService } from 'src/app/services/curso.service';
import { CarritoService } from 'src/app/services/carrito.service';
import Swal from 'sweetalert2';
import { FormatoMonedaPipe, FormatoFechaPipe } from 'src/app/utils/format.pipes';

@Component({
    selector: 'app-curso',
    templateUrl: './curso.component.html',
    styleUrls: ['./curso.component.css'],
    standalone: true,

    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [CommonModule, RouterModule, FormatoMonedaPipe, FormatoFechaPipe]
})
export class CursoComponent implements OnInit {

  curso:any = {}
  add_curso = false;
  // F2.13: el fallo de carga ya no deja la vista en "Cargando" perpetuo
  error = false;

  constructor(public readonly servicio: CursoService, public readonly carrito: CarritoService, private readonly _route: ActivatedRoute, private readonly _router: Router){

  }

  ngOnInit() {

    this._route.params.subscribe((params: Params)=>{
      const id = params['id'];
      this.servicio.getCursoPorId(id).subscribe({
        next: (respuesta): void => {
          this.curso = respuesta
      },
      error: (err) => {
        console.error(err)
        this.error = true;
      }
      });
    })

  }

  addCarritoCurso(curso:any) {
    this.carrito.addCurso(curso)
    void Swal.fire('Carrito','Curso añadido correctamente');
  }

}
