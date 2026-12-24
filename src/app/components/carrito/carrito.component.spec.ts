import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CarritoService } from '../../services/carrito.service';
import { AuthService } from '../../services/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, of, throwError } from 'rxjs';
import Swal from 'sweetalert2';

import { CarritoComponent } from './carrito.component';

describe('CarritoComponent', () => {
  let component: CarritoComponent;
  let fixture: ComponentFixture<CarritoComponent>;
  let carritoService: jasmine.SpyObj<CarritoService>;
  let authService: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;

  const mockCursos = [
    { id: 1, titulo: 'Curso 1', precio: 29.99 },
    { id: 2, titulo: 'Curso 2', precio: 49.99 }
  ];

  beforeEach(() => {
    const carritoServiceSpy = jasmine.createSpyObj('CarritoService', ['clean', 'isEmpty', 'totalCart', 'deleteCurso', 'hasItems', 'comprarCursos']);
    const authServiceSpy = jasmine.createSpyObj('AuthService', ['isLoginUser']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    carritoServiceSpy.myCart$ = of(mockCursos);

    TestBed.configureTestingModule({
      imports: [CarritoComponent],
      providers: [
        { provide: CarritoService, useValue: carritoServiceSpy },
        { provide: AuthService, useValue: authServiceSpy },
        { provide: ActivatedRoute, useValue: {} },
        { provide: Router, useValue: routerSpy }
      ]
    });

    fixture = TestBed.createComponent(CarritoComponent);
    component = fixture.componentInstance;
    carritoService = TestBed.inject(CarritoService) as jasmine.SpyObj<CarritoService>;
    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    fixture.detectChanges();
  });

  it('no elimina el producto hasta confirmar la baja (F2.12)', async () => {
    const swalSpy = spyOn(Swal, 'fire').and.returnValue(
      Promise.resolve({ isConfirmed: true } as any)
    );
    const item = { id: 5, titulo: 'Curso X' };

    component.eliminarCurso(item);
    // pendiente de confirmacion: aun no muta
    expect(carritoService.deleteCurso).not.toHaveBeenCalled();

    await Promise.resolve();
    expect(swalSpy).toHaveBeenCalledWith(
      jasmine.objectContaining({ showCancelButton: true })
    );
    expect(carritoService.deleteCurso).toHaveBeenCalledWith(5);
  });

  it('cancelar la baja deja el producto en el carrito (F2.12)', async () => {
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve({ isConfirmed: false } as any));

    component.eliminarCurso({ id: 5, titulo: 'Curso X' });
    await Promise.resolve();

    expect(carritoService.deleteCurso).not.toHaveBeenCalled();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('debería llamar a Swal.fire cuando el usuario no está logueado al comprar', () => {
    const swalSpy = spyOn(Swal, 'fire');
    authService.isLoginUser.and.returnValue(false);
    
    component.comprar();
    
    expect(swalSpy).toHaveBeenCalledWith('Compra','Debe estar logeado para realizar la compra');
    expect(router.navigate).toHaveBeenCalledWith(['/acceso']);
  });

  it('debería mostrar alerta cuando el carrito está vacío y usuario está logueado', () => {
    const swalSpy = spyOn(Swal, 'fire');
    authService.isLoginUser.and.returnValue(true);
    carritoService.hasItems.and.returnValue(false);
    
    component.comprar();
    
    expect(swalSpy).toHaveBeenCalledWith('Compra','El carrito está vacío');
    expect(carritoService.hasItems).toHaveBeenCalled();
  });

  it('debería procesar compra correctamente cuando usuario está logueado y carrito tiene items', () => {
    const swalSpy = spyOn(Swal, 'fire');
    authService.isLoginUser.and.returnValue(true);
    carritoService.hasItems.and.returnValue(true);
    carritoService.comprarCursos.and.returnValue(of({ success: true }));
    
    // Mock Swal.fire to return { isConfirmed: true }
    swalSpy.and.returnValue(Promise.resolve({ 
      isConfirmed: true,
      isDenied: false,
      isDismissed: false
    } as any));
    
    component.comprar();
    
    expect(carritoService.hasItems).toHaveBeenCalled();
    expect(swalSpy).toHaveBeenCalledWith(jasmine.objectContaining({
      title: '¿Estás seguro de realizar la compra?',
      text: "No se puede deshacer",
      icon: "question",
      showCancelButton: true,
      focusCancel: true
    }));
  });

  it('confirma la compra: envía los cursos, limpia el carrito, navega y avisa una sola vez', async () => {
    const cart$ = new BehaviorSubject(mockCursos);
    Object.defineProperty(carritoService, 'myCart$', { value: cart$, configurable: true });
    const swalSpy = spyOn(Swal, 'fire').and.returnValues(
      Promise.resolve({ isConfirmed: true } as any),
      Promise.resolve({} as any)
    );
    authService.isLoginUser.and.returnValue(true);
    carritoService.hasItems.and.returnValue(true);
    carritoService.comprarCursos.and.returnValue(of({ success: true }));
    carritoService.clean.and.callFake(() => cart$.next([]));

    component.comprar();
    await Promise.resolve();

    expect(carritoService.comprarCursos).toHaveBeenCalledOnceWith(mockCursos);
    expect(carritoService.clean).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalledWith(['/mis-cursos']);
    expect(swalSpy).toHaveBeenCalledWith('Compra', 'Procesada la compra correctamente');
  });

  it('no compra si el carrito queda vacío antes de confirmar', async () => {
    Object.defineProperty(carritoService, 'myCart$', { value: of([]), configurable: true });
    const swalSpy = spyOn(Swal, 'fire').and.returnValue(
      Promise.resolve({ isConfirmed: true } as any)
    );
    authService.isLoginUser.and.returnValue(true);
    carritoService.hasItems.and.returnValue(true);

    component.comprar();
    await Promise.resolve();

    expect(swalSpy).toHaveBeenCalledWith(jasmine.objectContaining({ showCancelButton: true }));
    expect(carritoService.comprarCursos).not.toHaveBeenCalled();
    expect(carritoService.clean).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('si la compra falla no limpia el carrito ni navega y muestra el error', async () => {
    const swalSpy = spyOn(Swal, 'fire').and.returnValues(
      Promise.resolve({ isConfirmed: true } as any),
      Promise.resolve({} as any)
    );
    authService.isLoginUser.and.returnValue(true);
    carritoService.hasItems.and.returnValue(true);
    carritoService.comprarCursos.and.returnValue(throwError(() => new Error('boom')));

    component.comprar();
    await Promise.resolve();

    expect(carritoService.comprarCursos).toHaveBeenCalledOnceWith(mockCursos);
    expect(carritoService.clean).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(swalSpy).toHaveBeenCalledWith('Compra', 'No se ha podido procesar la compra', 'error');
  });

  it('debería cancelar compra cuando usuario no confirma', () => {
    const swalSpy = spyOn(Swal, 'fire');
    authService.isLoginUser.and.returnValue(true);
    carritoService.hasItems.and.returnValue(true);
    
    // Mock Swal.fire to return { isConfirmed: false }
    swalSpy.and.returnValue(Promise.resolve({ 
      isConfirmed: false,
      isDenied: false,
      isDismissed: false
    } as any));
    
    component.comprar();
    
    expect(carritoService.hasItems).toHaveBeenCalled();
    expect(carritoService.comprarCursos).not.toHaveBeenCalled();
  });

  it('no compra si se cierra el diálogo de confirmación con error', async () => {
    spyOn(Swal, 'fire').and.returnValue(Promise.reject(new Error('dialog closed')));
    authService.isLoginUser.and.returnValue(true);
    carritoService.hasItems.and.returnValue(true);

    component.comprar();
    await Promise.resolve();
    await Promise.resolve();

    expect(carritoService.comprarCursos).not.toHaveBeenCalled();
    expect(carritoService.clean).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('trackById resuelve el id del curso o usa el índice como respaldo', () => {
    expect(component.trackById(0, { id: 5 })).toBe(5);
    expect(component.trackById(1, { curso: { id: 7 } })).toBe(7);
    expect(component.trackById(2, {})).toBe(2);
    expect(component.trackById(3, null)).toBe(3);
  });
});
