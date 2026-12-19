import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { of, Observable, throwError } from 'rxjs';

import { ValoracionComponent } from './valoracion.component';
import { ValoracionService } from 'src/app/services/valoracion.service';

describe('ValoracionComponent', () => {
  let component: ValoracionComponent;
  let fixture: ComponentFixture<ValoracionComponent>;
  let mockValoracionService: jasmine.SpyObj<ValoracionService>;

  beforeEach(() => {
    mockValoracionService = jasmine.createSpyObj('ValoracionService', [
      'getValoracionPorId',
      'getValoracionPorIdCurso',
      'getValoracionPorIdUsuario'
    ]);
    mockValoracionService.getValoracionPorId.and.returnValue(of({}));
    mockValoracionService.getValoracionPorIdCurso.and.returnValue(of({}));
    mockValoracionService.getValoracionPorIdUsuario.and.returnValue(of({}));

        TestBed.configureTestingModule({
      imports: [ValoracionComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: ValoracionService, useValue: mockValoracionService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    });
    fixture = TestBed.createComponent(ValoracionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('no pinta Valoracion/Fecha con huecos antes de resolver (F6)', () => {
    // peticiones colgadas: el bloque de valoracion/curso no debe renderizarse
    const never = () => new Observable(() => undefined);
    mockValoracionService.getValoracionPorId.and.returnValue(never());
    mockValoracionService.getValoracionPorIdCurso.and.returnValue(never());
    mockValoracionService.getValoracionPorIdUsuario.and.returnValue(never());
    const f2 = TestBed.createComponent(ValoracionComponent);
    f2.detectChanges();
    const el: HTMLElement = f2.nativeElement;
    expect(el.textContent).toContain('Cargando…');
    expect(el.querySelector('.info-valoracion')).toBeNull();
    expect(el.querySelector('.info-curso')).toBeNull();
    expect(el.textContent).not.toContain('Valoración /5');
    expect(el.textContent).not.toContain('Curso de ,');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('deja de estar cargando cuando una petición falla y el resto resuelve', () => {
    mockValoracionService.getValoracionPorId.and.returnValue(of({
      id: 9, puntuacion: 5, fecha: '2025-01-01', comentario: 'Buen curso'
    }));
    mockValoracionService.getValoracionPorIdCurso.and.returnValue(of({
      id: 4, titulo: 'Curso Angular'
    }));
    mockValoracionService.getValoracionPorIdUsuario.and.returnValue(
      throwError(() => new Error('500'))
    );

    component.id = 9;
    component.cargar();

    expect(component.cargando).toBeFalse();
    expect(component.valoracion.puntuacion).toBe(5);
    expect(component.curso.titulo).toBe('Curso Angular');
    expect(component.error).toBeFalse();
  });

  it('deja de estar cargando y marca error si las tres peticiones fallan', () => {
    const fallo = () => throwError(() => new Error('500'));
    mockValoracionService.getValoracionPorId.and.returnValue(fallo());
    mockValoracionService.getValoracionPorIdCurso.and.returnValue(fallo());
    mockValoracionService.getValoracionPorIdUsuario.and.returnValue(fallo());

    component.id = 9;
    component.cargar();

    expect(component.cargando).toBeFalse();
    expect(component.error).toBeTrue();
  });
});
