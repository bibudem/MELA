import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from "./app.component";

//Import material diseigner
import { NoopAnimationsModule } from "@angular/platform-browser/animations";
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatListModule } from "@angular/material/list";
import { MatToolbarModule } from "@angular/material/toolbar";
// import pour multiselect
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {HttpClient, HttpClientModule, HTTP_INTERCEPTORS} from '@angular/common/http';
import { SessionExpiredInterceptor } from './interceptors/session-expired.interceptor';
//import pour traduction
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';
import { MenuComponent } from './menu/menu.component';
import { AccueilComponent } from './components/accueil/accueil.component';
import { RevueConsulterComponent } from './components/monographie/revue-consulter/revue-consulter.component';
import { FilmConsulterComponent } from './components/monographie/film-consulter/film-consulter.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { LoginComponent } from './components/login/login.component';
import { LoginRoutingModule } from './components/login/login-routing.module';
import { PageNotFoundComponent } from './components/page-not-found/page-not-found.component';
import { AuthGuard } from "./services/auth-guard.service";
import {AdminGuard} from "./services/admin-guard.service";
import {MatTableModule} from "@angular/material/table";
import {MatPaginator, MatPaginatorModule} from "@angular/material/paginator";
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
registerLocaleData(localeFr, 'fr');
import { LOCALE_ID } from '@angular/core';
import {MatDatepickerModule} from "@angular/material/datepicker";
import {MatNativeDateModule} from "@angular/material/core";
import {MatProgressBarModule} from "@angular/material/progress-bar";
import {DragDropModule} from "@angular/cdk/drag-drop";
import {MatDialogModule} from "@angular/material/dialog";
import {MatTableExporterModule} from "mat-table-exporter";
import {MatSelectModule} from "@angular/material/select";
import {MatAutocompleteModule} from "@angular/material/autocomplete";
import {MatCheckboxModule} from "@angular/material/checkbox";
import {NotAutoriseComponent} from "./components/not-autorise/not-autorise.component";
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
// directive pour les masks
import {NotUserComponent} from "./components/not-user/not-user.component";
import {MatSortModule} from "@angular/material/sort";
import { ListeProcessusComponent } from './components/processus/liste-processus/liste-processus.component';
import {ListeProcessusDelailsComponent} from "./components/processus/liste-processus-details/liste-processus-details.component";
import {MonographieListeComponent} from "./components/monographie/monographie-liste/monographie-liste.component";
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import {ListFondsComponent} from "./components/configuration/fonds/list-fonds/list-fonds.component";
import {ListModesComponent} from "./components/configuration/modes/list-modes/list-modes.component";
import {PretConsulterComponent} from "./components/monographie/pret-consulter/pret-consulter.component";
import {FilmFormComponent} from "./components/monographie/film-form/film-form.component";
import {RevueFormComponent} from "./components/monographie/revue-form/revue-form.component";
import {PretFormComponent} from "./components/monographie/pret-form/pret-form.component";
import {MiseMonographiesComponent} from "./components/processus/importation-monographies/importation-monographies.component";
import {MiseFilmsComponent} from "./components/processus/importation-films/importation-films.component";
import {MisePretsComponent} from "./components/processus/importation-prets/importation-prets.component";
import {ListBoxModule} from "@syncfusion/ej2-angular-dropdowns";
import { RouterModule } from '@angular/router';
import {LogsComponent} from "./components/logs/logs.component";
import {ConfirmDialogComponent} from "./components/shared/confirm-dialog.component";


@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    FooterComponent,
    MenuComponent,
    AccueilComponent,
    RevueConsulterComponent,
    FilmConsulterComponent,
    LoginComponent,
    PageNotFoundComponent,
    NotUserComponent,
    NotAutoriseComponent,
    ListeProcessusComponent,
    ListeProcessusDelailsComponent,
    MonographieListeComponent,
    ListModesComponent,
    ListFondsComponent,
    PretConsulterComponent,
    FilmFormComponent,
    RevueFormComponent,
    PretFormComponent,
    MiseMonographiesComponent,
    MiseFilmsComponent,
    MisePretsComponent,
    LogsComponent,
    ConfirmDialogComponent
  ],
    imports: [
        RouterModule,
        BrowserModule,
        LoginRoutingModule,
        AppRoutingModule,
        FormsModule,
        // import HttpClientModule after BrowserModule.
        HttpClientModule,
        TranslateModule.forRoot({
            loader: {
                provide: TranslateLoader,
                useFactory: HttpLoaderFactory,
                deps: [HttpClient]
            }
        }),

        ReactiveFormsModule,
        BrowserAnimationsModule,
        HttpClientModule,
        NoopAnimationsModule,
        MatButtonModule,
        MatCardModule,
        MatIconModule,
        MatInputModule,
        MatListModule,
        MatToolbarModule,
        MatTableModule,
        MatPaginatorModule,
        MatNativeDateModule,
        MatDatepickerModule,
        MatProgressBarModule,
        ListBoxModule,
        DragDropModule,
        MatDialogModule,
        MatTableExporterModule,
        MatSelectModule,
        MatAutocompleteModule,
        MatCheckboxModule,
        MatSortModule,
        MatProgressSpinnerModule,
        NgbModule

    ],
  providers: [
    AuthGuard,
    AdminGuard,
    { provide: LOCALE_ID, useValue: "fr-FR" },
    { provide: HTTP_INTERCEPTORS, useClass: SessionExpiredInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }

//fonction ajouté pour la traduction
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http);
}
