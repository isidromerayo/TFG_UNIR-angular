import { Routes } from '@angular/router';
import { AutenticacionGuard } from './autenticacion.guard';

export const routes: Routes = [
  {path:'home', loadComponent: () => import('./components/home/home.component').then(m => m.HomeComponent)},
  {path:'registro', loadComponent: () => import('./components/registro/registro.component').then(m => m.RegistroComponent)},
  {path:'categorias', loadComponent: () => import('./components/categorias/categorias.component').then(m => m.CategoriasComponent)},
  {path:'categoria/:id', loadComponent: () => import('./components/categoria/categoria.component').then(m => m.CategoriaComponent)},
  {path:'curso/:id', loadComponent: () => import('./components/curso/curso.component').then(m => m.CursoComponent)},
  {path:'valoracion/:id', loadComponent: () => import('./components/valoracion/valoracion.component').then(m => m.ValoracionComponent)},
  {path: 'buscar/:search', loadComponent: () => import('./components/busqueda/busqueda.component').then(m => m.BusquedaComponent)},
  {path:'carrito', loadComponent: () => import('./components/carrito/carrito.component').then(m => m.CarritoComponent)},
  {path:'acceso', loadComponent: () => import('./components/acceso/acceso.component').then(m => m.AccesoComponent)},
  {path:'mis-datos', loadComponent: () => import('./components/mis-datos/mis-datos.component').then(m => m.MisDatosComponent),canActivate:[AutenticacionGuard]},
  {path:'mis-cursos', loadComponent: () => import('./components/mis-cursos/mis-cursos.component').then(m => m.MisCursosComponent),canActivate:[AutenticacionGuard]},
  {path:'', redirectTo: '/home', pathMatch: 'full'},
  {path:'**', loadComponent: () => import('./components/no-encontrado/no-encontrado.component').then(m => m.NoEncontradoComponent)},
];
