import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { HomeComponent } from './home.component';
import { HomeService } from 'src/app/services/home.service';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let mockHomeService: jasmine.SpyObj<HomeService>;

  beforeEach(() => {
    mockHomeService = jasmine.createSpyObj('HomeService', [
      'getCursosDestacadosPortada',
      'getOpinionesCursosPortada',
      'getCursosUltimasPortada'
    ]);

    // Mock responses
    mockHomeService.getCursosDestacadosPortada.and.returnValue(of([]));
    mockHomeService.getOpinionesCursosPortada.and.returnValue(of([]));
    mockHomeService.getCursosUltimasPortada.and.returnValue(of([]));

        TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        { provide: HomeService, useValue: mockHomeService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    });
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty arrays', () => {
    expect(component.cursos).toEqual([]);
    expect(component.opiniones).toEqual([]);
    expect(component.actualizaciones).toEqual([]);
  });

  it('usa una jerarquia de encabezados correcta en el home (F2.2)', () => {
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    // un unico <h1> en el home: el del hero (slider); las secciones son h2
    expect(el.querySelectorAll('h1').length).toBe(1);
    expect(el.querySelector('h1')?.textContent).toContain('Encuentra tu curso');
    expect(el.querySelector('.cursos-destacados h2')?.textContent).toContain('Cursos destacados');
    expect(el.querySelectorAll('h4').length).toBe(0);
  });

  it('muestra estados vacios con role=status durante la carga (F2.13)', () => {
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Sin cursos destacados por ahora.');
    expect(el.textContent).toContain('Sin opiniones por ahora.');
    expect(el.textContent).toContain('Sin actualizaciones recientes.');
  });

  it('muestra el error con reintento cuando falla una seccion (F2.13)', () => {
    mockHomeService.getCursosDestacadosPortada.and.returnValue(
      throwError(() => new Error('boom'))
    );
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('No se han podido cargar los cursos destacados.');
    expect(el.textContent).toContain('Reintentar');
    expect(component.errorCursos).toBeTrue();
  });

  it('should call HomeService methods on initialization', () => {
    expect(mockHomeService.getCursosDestacadosPortada).toHaveBeenCalled();
    expect(mockHomeService.getOpinionesCursosPortada).toHaveBeenCalled();
    expect(mockHomeService.getCursosUltimasPortada).toHaveBeenCalled();
  });
});
