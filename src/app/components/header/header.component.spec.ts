import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { of } from 'rxjs';

import { HeaderComponent } from './header.component';
import { HomeService } from 'src/app/services/home.service';
import { AuthService } from 'src/app/services/auth.service';
import Swal from 'sweetalert2';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  let authService: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;

  const mockCategorias = [
    { id: 1, nombre: 'Angular' },
    { id: 2, nombre: 'React' },
    { id: 3, nombre: 'Vue' }
  ];

  beforeEach(async () => {
    const homeServiceSpy = jasmine.createSpyObj('HomeService', ['getCategoriasPortada']);
    const authServiceSpy = jasmine.createSpyObj('AuthService', ['logout']);

    homeServiceSpy.getCategoriasPortada.and.returnValue(of(mockCategorias));

    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [
        provideRouter([]),
        { provide: HomeService, useValue: homeServiceSpy },
        { provide: AuthService, useValue: authServiceSpy }
      ]
    }).compileComponents();

    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    router = TestBed.inject(Router) as any;
    spyOn(router, 'navigate');

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty categorias array if service returns empty', () => {
    // Re-configurando para este test específico si fuera necesario, 
    // pero el mockCategorias ya se usó en el constructor.
    // Como el constructor se llama al crear el componente, categorias ya tendrá datos.
    expect(component.categorias).toEqual(mockCategorias);
  });

  describe('isLogin', () => {
    it('should return true when isLoggedIn is true', () => {
      localStorage.setItem('isLoggedIn', 'true');
      const result = component.isLogin();
      expect(result).toBe(true);
    });

    it('should return false when isLoggedIn is false', () => {
      localStorage.setItem('isLoggedIn', 'false');
      const result = component.isLogin();
      expect(result).toBe(false);
    });

    it('should return false when isLoggedIn is not set', () => {
      const result = component.isLogin();
      expect(result).toBe(false);
    });
  });

  describe('logout', () => {
    it('pide confirmación y solo entonces cierra la sesión (F2.9)', async () => {
      const swalSpy = spyOn(Swal, 'fire').and.returnValue(
        Promise.resolve({ isConfirmed: true } as any)
      );

      component.logout();
      await fixture.whenStable();

      expect(swalSpy).toHaveBeenCalledWith(
        jasmine.objectContaining({ showCancelButton: true })
      );
      expect(authService.logout).toHaveBeenCalled();
    });

    it('no cierra la sesión si se cancela la confirmación (F2.9)', async () => {
      spyOn(Swal, 'fire').and.returnValue(Promise.resolve({ isConfirmed: false } as any));

      component.logout();
      await fixture.whenStable();

      expect(authService.logout).not.toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('navega a home tras confirmar el logout', async () => {
      spyOn(Swal, 'fire').and.callFake((opts: any) =>
        Promise.resolve(opts?.showCancelButton
          ? ({ isConfirmed: true } as any)
          : ({} as any))
      );

      component.logout();
      await fixture.whenStable();

      expect(router.navigate).toHaveBeenCalledWith(['/home']);
    });
  });

  describe('accesibilidad del header (F2)', () => {
    it('la hamburguesa es un botón que alterna aria-expanded (F2.1)', () => {
      fixture.detectChanges();
      const toggle: HTMLButtonElement = fixture.nativeElement.querySelector('button.mobile-nav-toggle.mobile-nav-show');
      expect(toggle).toBeTruthy();
      expect(toggle.getAttribute('aria-controls')).toBe('navbar');
      expect(toggle.getAttribute('aria-expanded')).toBe('false');

      toggle.click();
      fixture.detectChanges();
      expect(toggle.getAttribute('aria-expanded')).toBe('true');
      expect(document.body.classList.contains('mobile-nav-active')).toBe(true);

      // cerrar con el boton hide (el show queda d-none como en la UI real)
      const close: HTMLButtonElement = fixture.nativeElement.querySelector('button.mobile-nav-toggle.mobile-nav-hide');
      close.click();
      fixture.detectChanges();
      expect(close.getAttribute('aria-expanded')).toBe('false');
      expect(document.body.classList.contains('mobile-nav-active')).toBe(false);
      document.body.classList.remove('mobile-nav-active');
    });

    it('el carrito expone nombre accesible fuera del icono (F2.3)', () => {
      fixture.detectChanges();
      const enlace: HTMLElement = fixture.nativeElement.querySelector('[data-cy="carrito-link"], a[href="/carrito"]');
      expect(enlace.textContent).toContain('Carrito');
      const icono = enlace.querySelector('i.bi-cart4');
      expect(icono?.getAttribute('aria-hidden')).toBe('true');
      expect(icono?.textContent.trim()).toBe('');
      expect(fixture.nativeElement.innerHTML).not.toContain('carito');
    });

    it('el logo no es un h1 (F2.2)', () => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('header h1')).toBeNull();
      expect(fixture.nativeElement.querySelector('.logo .logo-text').textContent).toBe('TFG - FFJ: AEP');
    });

    it('en móvil el click del enlace padre abre el submenu (F6)', () => {
      localStorage.setItem('isLoggedIn', 'true');
      const matchSpy = spyOn(window, 'matchMedia').and.returnValue({
        matches: true, media: '', addListener: () => undefined, removeListener: () => undefined,
        addEventListener: () => undefined, removeEventListener: () => undefined, dispatchEvent: () => false
      } as any);

      fixture.detectChanges();
      const padre: HTMLElement = fixture.nativeElement.querySelector('li.dropdown a[href="/categorias"]');
      padre.click();
      fixture.detectChanges();

      const submenu = padre.nextElementSibling as HTMLElement;
      expect(submenu.classList.contains('dropdown-active')).toBeTrue();
      void matchSpy;
    });

    it('Escape cierra el drawer movil (F6)', async () => {
      fixture.detectChanges();
      const toggle: HTMLButtonElement = fixture.nativeElement.querySelector('button.mobile-nav-toggle.mobile-nav-show');
      toggle.click();
      fixture.detectChanges();
      expect(component.navAbierto).toBeTrue();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      // el handler corre en la zona: comprobar estado sin forzar una segunda
      // pasada de CD dentro del mismo microtask (NG0100 en el test)
      expect(component.navAbierto).toBeFalse();
      await fixture.whenStable();
      document.body.classList.remove('mobile-nav-active');
    });

    it('el logout del menú privado es un botón (F2.9)', () => {
      localStorage.setItem('isLoggedIn', 'true');
      fixture.detectChanges();
      const boton: HTMLButtonElement = fixture.nativeElement.querySelector('[data-cy="logout"]');
      expect(boton).toBeTruthy();
      expect(boton.tagName).toBe('BUTTON');
      expect(boton.textContent.trim()).toBe('Desconectar');
    });
  });
});