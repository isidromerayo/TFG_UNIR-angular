import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(withXhr()),
        provideHttpClientTesting()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should have as title \'frontend-angular\'', () => {
    expect(component.title).toEqual('frontend-angular');
  });

  it('expone skip-link como primer enfocable hacia #main (F2.7)', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const skip = compiled.querySelector('a.skip-link');
    expect(skip?.getAttribute('href')).toBe('#main');
    expect((skip?.textContent ?? '').trim()).toBe('Saltar al contenido');
    expect(compiled.querySelector('main#main')).toBeTruthy();
    const enfocables = Array.from(compiled.querySelectorAll('a[href], button, input'));
    // comparacion por referencia materializada (evita Element|null en toBe)
    expect(skip ? enfocables[0] === skip : false).toBeTrue();
  });

  it('should render title', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    // F2.2: el logo del header es .logo-text (no un h1, que pertenece a la pagina)
    expect(compiled.querySelector('.logo-text')?.textContent).toContain('TFG - FFJ: AEP');
  });
});