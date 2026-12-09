import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';

import { CategoriasComponent } from './categorias.component';
import { CategoriaService } from 'src/app/services/categoria.service';

describe('CategoriasComponent', () => {
  let component: CategoriasComponent;
  let fixture: ComponentFixture<CategoriasComponent>;
  let mockCategoriaService: jasmine.SpyObj<CategoriaService>;

  beforeEach(() => {
    mockCategoriaService = jasmine.createSpyObj('CategoriaService', ['getAllCategorias']);
    mockCategoriaService.getAllCategorias.and.returnValue(of([]));

        TestBed.configureTestingModule({
      imports: [CategoriasComponent],
      providers: [
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: CategoriaService, useValue: mockCategoriaService }
      ]
    });
    fixture = TestBed.createComponent(CategoriasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('muestra el estado vacio cuando no hay categorias (F2.13)', () => {
    mockCategoriaService.getAllCategorias.and.returnValue(of([]));
    fixture = TestBed.createComponent(CategoriasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Sin categorías por ahora.');
  });

  it('muestra el error con reintento cuando falla la carga (F2.13)', () => {
    spyOn(console, 'error');
    mockCategoriaService.getAllCategorias.and.returnValue(throwError(() => new Error('boom')));
    fixture = TestBed.createComponent(CategoriasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('No se han podido cargar las categorías.');
    expect(el.textContent).toContain('Reintentar');
    expect(component.error).toBeTrue();
  });
});
