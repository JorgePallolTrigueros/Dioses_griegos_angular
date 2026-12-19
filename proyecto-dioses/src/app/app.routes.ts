import { Routes } from '@angular/router';
import { DiosComponent } from './dios/dios.component';
import { BatallaListComponent } from './batalla-list/batalla-list.component';
import { ListaDiosComponent } from './lista-dios/lista-dios.component';
import { FormDiosComponent } from './form-dios/form-dios.component';
import { FormBatallaComponent } from './form-batalla/form-batalla.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'lista-dios' },
  { path: 'lista-dios', component: ListaDiosComponent, title: 'Dioses y héroes · Olimpo' },
  { path: 'dios/:id', component: DiosComponent, title: 'Ficha mitológica · Olimpo' },
  { path: 'batalla-list', component: BatallaListComponent, title: 'Batallas · Olimpo' },
  { path: 'form-dios', component: FormDiosComponent },
  { path: 'form-dios/:id', component: FormDiosComponent },
  { path: 'editar-dios/:id', redirectTo: 'form-dios/:id' },
  { path: 'form-batalla', component: FormBatallaComponent },
  { path: 'form-batalla/:id', component: FormBatallaComponent },
  { path: 'batalla/:id', redirectTo: 'batalla-list' },
  { path: '**', redirectTo: 'lista-dios' }
];
