import { NgModule } from '@angular/core';
import {CanActivate, RouterModule, Routes} from '@angular/router';
import { AccueilComponent } from './components/accueil/accueil.component';
import { PageNotFoundComponent } from './components/page-not-found/page-not-found.component';
import { AuthGuard } from "./services/auth-guard.service";
import {NotUserComponent} from "./components/not-user/not-user.component";
import {AdminGuard} from "./services/admin-guard.service";
import {NotAutoriseComponent} from "./components/not-autorise/not-autorise.component";
import {ListeProcessusComponent} from "./components/processus/liste-processus/liste-processus.component";
import {ListeProcessusDelailsComponent} from "./components/processus/liste-processus-details/liste-processus-details.component";
import {MonographieListeComponent} from "./components/monographie/monographie-liste/monographie-liste.component";
import {RevueConsulterComponent} from "./components/monographie/revue-consulter/revue-consulter.component";
import {FilmConsulterComponent} from "./components/monographie/film-consulter/film-consulter.component";
import {MiseAjourMonographieComponent} from "./components/processus/mise-a-jour-monografies/mise-a-jour-monografies.component";
import {ListFondsComponent} from "./components/configuration/fonds/list-fonds/list-fonds.component";
import {ListModesComponent} from "./components/configuration/modes/list-modes/list-modes.component";
import {PretConsulterComponent} from "./components/monographie/pret-consulter/pret-consulter.component";
import {FilmFormComponent} from "./components/monographie/film-form/film-form.component";
import {RevueFormComponent} from "./components/monographie/revue-form/revue-form.component";
import {PretFormComponent} from "./components/monographie/pret-form/pret-form.component";
import {MiseMonographiesComponent} from "./components/processus/importation-monographies/importation-monographies.component";
import {MiseFilmsComponent} from "./components/processus/importation-films/importation-films.component";
import {MisePretsComponent} from "./components/processus/importation-prets/importation-prets.component";
import {LogsComponent} from "./components/logs/logs.component";

const routes: Routes = [
  { path: '', component: AccueilComponent, canActivate: [AuthGuard] },
  { path: 'accueil', component: AccueilComponent, canActivate: [AuthGuard] },
  { path: 'monographies/liste', component: MonographieListeComponent, canActivate: [AuthGuard] },
  { path: 'monographie/:id', component: RevueConsulterComponent, canActivate: [AuthGuard] },
  { path: 'monographie/edit/:id', component: RevueFormComponent, canActivate: [AuthGuard] },
  { path: 'film/:id', component: FilmConsulterComponent, canActivate: [AuthGuard]},
  { path: 'film/edit/:id', component: FilmFormComponent , canActivate: [AuthGuard] },
  { path: 'pret/:id', component: PretConsulterComponent, canActivate: [AuthGuard] },
  { path: 'pret/edit/:id', component: PretFormComponent, canActivate: [AuthGuard] },
  { path: 'processus', component: ListeProcessusComponent, canActivate: [AuthGuard] },
  { path: 'processus/add', component: ListeProcessusComponent, canActivate: [AuthGuard] },
  { path: 'logs', component: LogsComponent, canActivate: [AuthGuard] },
  { path: 'processus/details/:id', component: ListeProcessusDelailsComponent, canActivate: [AuthGuard] },
  { path: 'mise-a-jour-monografies', component: MiseMonographiesComponent, canActivate: [AuthGuard] },
  { path: 'mise-a-jour-films', component: MiseFilmsComponent, canActivate: [AuthGuard] },
  { path: 'mise-a-jour-prets', component: MisePretsComponent, canActivate: [AuthGuard] },
  { path: 'list-fonds', component: ListFondsComponent, canActivate: [AuthGuard] },
  { path: 'list-modes', component: ListModesComponent, canActivate: [AuthGuard] },
  { path: 'page-not-found', component: PageNotFoundComponent, canActivate: [AuthGuard]  },
  { path: 'not-user', component: NotUserComponent },
  { path: 'not-acces', component: NotAutoriseComponent, canActivate: [AuthGuard] },
  { path: '**', component: PageNotFoundComponent, canActivate: [AuthGuard] }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {
}
