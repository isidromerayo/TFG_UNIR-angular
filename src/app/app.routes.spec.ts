import { Type } from '@angular/core';

import { routes } from './app.routes';
import { AutenticacionGuard } from './autenticacion.guard';
import { HomeComponent } from './components/home/home.component';
import { NoEncontradoComponent } from './components/no-encontrado/no-encontrado.component';
import { RegistroComponent } from './components/registro/registro.component';
import { CategoriasComponent } from './components/categorias/categorias.component';
import { CarritoComponent } from './components/carrito/carrito.component';
import { AccesoComponent } from './components/acceso/acceso.component';
import { CategoriaComponent } from './components/categoria/categoria.component';
import { CursoComponent } from './components/curso/curso.component';
import { BusquedaComponent } from './components/busqueda/busqueda.component';
import { ValoracionComponent } from './components/valoracion/valoracion.component';
import { MisCursosComponent } from './components/mis-cursos/mis-cursos.component';
import { MisDatosComponent } from './components/mis-datos/mis-datos.component';

describe('app.routes', () => {
  const privatePaths = ['mis-datos', 'mis-cursos'];

  it('defines the navigation contract paths', () => {
    const paths = routes.map((route) => route.path);
    expect(paths).toEqual([
      'home', 'registro', 'categorias', 'categoria/:id', 'curso/:id',
      'valoracion/:id', 'buscar/:search', 'carrito', 'acceso',
      'mis-datos', 'mis-cursos', '', '**'
    ]);
  });

  it('protects the private routes with AutenticacionGuard and leaves the public ones open', () => {
    for (const route of routes) {
      if (privatePaths.includes(route.path!)) {
        expect(route.canActivate).toContain(AutenticacionGuard);
      } else {
        expect(route.canActivate).toBeUndefined();
      }
    }
  });

  it('redirects the root path to /home with pathMatch full', () => {
    const root = routes.find((route) => route.path === '')!;
    expect(root.redirectTo).toBe('/home');
    expect(root.pathMatch).toBe('full');
  });

  it('resolves every lazy component of the route table', async () => {
    const expected: Array<[string, Type<unknown>]> = [
      ['home', HomeComponent],
      ['registro', RegistroComponent],
      ['categorias', CategoriasComponent],
      ['categoria/:id', CategoriaComponent],
      ['curso/:id', CursoComponent],
      ['valoracion/:id', ValoracionComponent],
      ['buscar/:search', BusquedaComponent],
      ['carrito', CarritoComponent],
      ['acceso', AccesoComponent],
      ['mis-datos', MisDatosComponent],
      ['mis-cursos', MisCursosComponent],
      ['**', NoEncontradoComponent]
    ];

    for (const [path, component] of expected) {
      const route = routes.find((r) => r.path === path)!;
      expect(route.component).toBeUndefined();
      expect(route.loadComponent).toBeDefined();
      const loaded = await route.loadComponent!();
      expect(loaded).toBe(component);
    }
  });
});
