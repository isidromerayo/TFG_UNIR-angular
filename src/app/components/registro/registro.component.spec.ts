import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { of, throwError, Observable } from 'rxjs';
import Swal from 'sweetalert2';

import { RegistroComponent } from './registro.component';
import { UsuarioService } from 'src/app/services/usuario.service';
import { Usuario } from 'src/app/model/usuario';

function neverPending(): Observable<never> {
  return new Observable<never>(() => undefined);
}

describe('RegistroComponent', () => {
  let component: RegistroComponent;
  let fixture: ComponentFixture<RegistroComponent>;
  let usuarioService: jasmine.SpyObj<UsuarioService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    const usuarioServiceSpy = jasmine.createSpyObj('UsuarioService', ['crear']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [FormsModule, RegistroComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: UsuarioService, useValue: usuarioServiceSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: {} }
      ]
    }).compileComponents();

    usuarioService = TestBed.inject(UsuarioService) as jasmine.SpyObj<UsuarioService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RegistroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('crearUsuario', () => {
    it('should handle invalid form sin alert nativo (F3.3/F3.5)', () => {
      const alertSpy = spyOn(window, 'alert');
      const swalSpy = spyOn(Swal, 'fire');
      const form = {
        form: {
          status: 'INVALID',
          reset: jasmine.createSpy('reset'),
          controls: { nombre: { invalid: true }, email: { invalid: true } }
        }
      };

      component.crearUsuario(form);

      // nada de alert(): marca submitted (errores inline), avisa con Swal y
      // no llama al servicio
      expect(alertSpy).not.toHaveBeenCalled();
      expect(component.submitted).toBeTrue();
      expect(swalSpy).toHaveBeenCalledWith(
        'Registro incompleto',
        jasmine.any(String),
        'warning'
      );
      expect(usuarioService.crear).not.toHaveBeenCalled();
    });

    it('should handle successful registration', () => {
      const swalSpy = spyOn(Swal, 'fire');
      usuarioService.crear.and.returnValue(of({ id: 1 }));
      const form = { form: { status: 'VALID', reset: jasmine.createSpy('reset') } };
      
      component.usuario = new Usuario('Test', 'User', 'test@test.com', 'pass');
      component.crearUsuario(form);

      // tras un alta correcta el formulario vuelve a estado pristino
      // (submitted y enviando se resetean junto al form)
      expect(component.submitted).toBeFalse();
      expect(component.enviando).toBeFalse();
      expect(usuarioService.crear).toHaveBeenCalledWith(component.usuario);
      expect(swalSpy).toHaveBeenCalledWith('Alta', jasmine.stringMatching(/registrado.*correctamente/));
      expect(form.form.reset).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/acceso']);
    });

    it('should handle registration error', () => {
      const swalSpy = spyOn(Swal, 'fire');
      const errorMsg = 'Email already exists';
      usuarioService.crear.and.returnValue(throwError(() => ({ error: { message: errorMsg } })));
      const form = { form: { status: 'VALID', reset: jasmine.createSpy('reset') } };

      component.usuario = new Usuario('Test', 'User', 'test@test.com', 'pass');
      component.crearUsuario(form);

      expect(component.submitted).toBeTrue();
      expect(usuarioService.crear).toHaveBeenCalled();
      expect(swalSpy).toHaveBeenCalledWith('Alta de usuario', jasmine.stringMatching(/problemas/), 'error');
    });

    it('should build the message from the backend validation errors', () => {
      expect(component.formatError({
        message: 'Validation failed',
        errors: { password: 'La contraseña debe tener entre 8 y 72 caracteres' }
      })).toBe('La contraseña debe tener entre 8 y 72 caracteres');
    });

    it('should fall back to the generic API message', () => {
      expect(component.formatError({ message: 'Email already exists' })).toBe('Email already exists');
      expect(component.formatError()).toBe('Error desconocido');
    });
  });

  it('should expose the backend password bounds', () => {
    expect(component.passwordMinLength).toBe(8);
    expect(component.passwordMaxLength).toBe(72);
  });

  it('should reset form', () => {
    const form = { form: { reset: jasmine.createSpy('reset') } };
    component.onReset(form);
    expect(form.form.reset).toHaveBeenCalled();
  });

  it('declara autocomplete y spellcheck en los campos (F3.1/F3.2)', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('#nombre')?.getAttribute('autocomplete')).toBe('given-name');
    expect(el.querySelector('#apellidos')?.getAttribute('autocomplete')).toBe('family-name');
    const email = el.querySelector('#email') as HTMLInputElement;
    expect(email.getAttribute('autocomplete')).toBe('email');
    expect(email.getAttribute('spellcheck')).toBe('false');
    expect(el.querySelector('#pass')?.getAttribute('autocomplete')).toBe('new-password');
  });

  it('los errores inline quedan vinculados por aria-describedby con role=alert (F3.4)', async () => {
    // fixture nuevo con submitted=true ANTES del primer CD: el submit invalido
    // marca submitted, y cada error queda anunciado (role=alert) y descrito por
    // el aria-describedby de su input
    const fresh = TestBed.createComponent(RegistroComponent);
    fresh.componentInstance.usuario = new Usuario('', '', '', '');
    fresh.componentInstance.submitted = true;
    fresh.detectChanges();
    await fresh.whenStable();
    const el: HTMLElement = fresh.nativeElement;
    // el usuario escribe y borra: touched + required-invalid (flujo real)
    const input = el.querySelector('#nombre') as HTMLInputElement;
    input.value = 'x';
    input.dispatchEvent(new Event('input'));
    input.value = '';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    fresh.detectChanges();
    await fresh.whenStable();
    expect(el.querySelector('#nombre')?.getAttribute('aria-describedby')).toContain('nombre-error');
    const errorVisible = el.querySelector('#nombre-error');
    expect(errorVisible?.getAttribute('role')).toBe('alert');
    expect(errorVisible?.textContent).toContain('obligatorio');
    expect(el.querySelector('#pass')?.getAttribute('aria-describedby')).toContain('pass-error');
    fresh.destroy();
  });

  it('un segundo submit durante la peticion no repite la llamada (F3.3)', () => {
    // neverPending: la peticion sigue en vuelo durante todo el test
    usuarioService.crear.and.returnValue(neverPending());
    const form = {
      form: {
        status: 'VALID',
        reset: jasmine.createSpy('reset'),
        controls: { nombre: { invalid: false }, email: { invalid: false } }
      }
    };
    component.usuario = new Usuario('Test', 'User', 't@t.co', 'pass1234');

    component.crearUsuario(form);
    component.crearUsuario(form);

    expect(usuarioService.crear).toHaveBeenCalledTimes(1);
    expect(component.enviando).toBeTrue();
    expect(usuarioService.crear).toHaveBeenCalledTimes(1);
  });
});
