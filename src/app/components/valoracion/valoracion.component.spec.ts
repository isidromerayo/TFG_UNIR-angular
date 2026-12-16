import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { of, Observable } from 'rxjs';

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
});
