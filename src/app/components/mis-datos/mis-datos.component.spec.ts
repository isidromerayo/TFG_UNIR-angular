import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { MisDatosComponent } from './mis-datos.component';
import { AuthService } from 'src/app/services/auth.service';

describe('MisDatosComponent', () => {
  let component: MisDatosComponent;
  let fixture: ComponentFixture<MisDatosComponent>;
  let mockAuthService: jasmine.SpyObj<AuthService>;

  beforeEach(() => {
    mockAuthService = jasmine.createSpyObj('AuthService', ['getUser']);
    mockAuthService.getUser.and.returnValue({});

        TestBed.configureTestingModule({
      imports: [MisDatosComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: mockAuthService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    });
    fixture = TestBed.createComponent(MisDatosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize usuario from AuthService', () => {
    expect(mockAuthService.getUser).toHaveBeenCalled();
    expect(component.usuario).toEqual({});
  });

  it('getUser() null (sin sesión): no lanza y muestra estado sin sesión con enlace a /acceso', () => {
    mockAuthService.getUser.and.returnValue(null);

    const noSessionFixture = TestBed.createComponent(MisDatosComponent);
    noSessionFixture.detectChanges();
    const el: HTMLElement = noSessionFixture.nativeElement;

    expect(el.textContent).toContain('No has iniciado sesión.');
    expect(el.textContent).not.toContain('Nombre y apellidos');
    const link = el.querySelector('a[href="/acceso"]');
    expect(link).not.toBeNull();
  });

  it('con sesión renderiza los pares etiqueta/valor como <dl>', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('dl.detalle-curso dt.perfil-datos')).not.toBeNull();
    expect(el.querySelector('dl.detalle-curso dd')).not.toBeNull();
    expect(el.textContent).not.toContain('No has iniciado sesión.');
  });
});
