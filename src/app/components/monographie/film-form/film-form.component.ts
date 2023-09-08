import { Component, OnInit, ViewChild } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { Observable } from "rxjs";
import { Film } from "src/app/models/Film";
import { tap } from "rxjs/operators";
import { MonographieFormulaireService } from "../../../services/monographie-formulaire.service";
import { NgForm } from '@angular/forms';
import { MethodesGlobal } from "../../../lib/MethodesGlobal";
import { ListeChoixOptions } from "../../../lib/ListeChoixOptions";
import { TranslateService } from "@ngx-translate/core";
import { Location } from '@angular/common';
import { FilmFormulaireService } from "../../../services/film-formulaire.service";
import {OutilsService} from "../../../services/outils.service";

@Component({
  selector: "app-film-form",
  templateUrl: "./film-form.component.html",
  styleUrls: ["./film-form.component.css"],
})
export class FilmFormComponent implements OnInit {
  bouttonAction = '';
  films$: Observable<any[]> | undefined;
  // @ts-ignore
  film: Film ={};
  idFilm: number = 0;
  methodesGlobal: MethodesGlobal = new MethodesGlobal();
  listeChoixOptions: ListeChoixOptions = new ListeChoixOptions();
  listeDonnes: any = [];
  selectFournisseurs: any = [];
  arrayAnnee: any = [];
  periodeAnnees: any = [];
  action = 'add';
  ifAdmin = false;
  conditionIdFilm = false;
  placeholderDebut = 'yyyy-mm-jj';
  placeholderFin = 'yyyy-mm-jj';
  listeModeAchat: any = [];

  // @ts-ignore
  @ViewChild('closebutton') closebutton: any;

  constructor(
    private filmService: FilmFormulaireService,
    private monographieFormulaireService: MonographieFormulaireService,
    private route: ActivatedRoute,
    private router: Router,
    private translate: TranslateService,
    private _location: Location,
    private outilsService: OutilsService
  ) {}

  ngOnInit(): void {
    this.ifAdmin = this.methodesGlobal.ifAdminFunction();
    if (!this.methodesGlobal.ifAdminFunction()) {
      this.router.navigate(['/not-acces']);
    }

    this.translate.get('btn-ajouter').subscribe((res: string) => {
      this.bouttonAction = res;
    });
    this.methodesGlobal.afficher('addBoutton');
    this.methodesGlobal.nonAfficher('saveBoutton');

    if (this.route.snapshot.paramMap.get("id") != 'add') {
      this.idFilm = Number(this.route.snapshot.paramMap.get("id"));
      if (this.idFilm) {
        this.remplireFiche(this.idFilm);
        this.conditionIdFilm = true;
      } else {
        this.reload('/404');
      }
    }

    if (this.route.snapshot.paramMap.get("id") == 'add') {
      this.conditionIdFilm = false;
      this.action = 'add';
      this.idFilm = 0;
    }

    this.arrayAnnee = this.methodesGlobal.anneeOptions();
    this.methodesGlobal.creerTbModes(this.listeModeAchat, this.outilsService);
  }

  backClicked() {
    this._location.back();
  }

  async remplireFiche(id: number) {
    this.action = 'save';
    this.translate.get('btn-enregistrer').subscribe((res: string) => {
      this.bouttonAction = res;
    });
    this.methodesGlobal.nonAfficher('addBoutton');
    this.methodesGlobal.afficher('saveBoutton');

    this.films$ = this.consulter(id);
    // @ts-ignore
    await this.films$.subscribe(res => {
      this.film = res[0];
      if(this.film!==undefined){
        if (this.film.debutLicence) {
          this.placeholderDebut = this.film.debutLicence;
        }
        if (this.film.finLicence) {
          this.placeholderFin = this.film.finLicence;
        }
        localStorage.setItem('idRevue', this.film.idFilm.toString());
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/monographies/liste']);
  }

  post(film: Film): void {
    this.films$ = this.filmService
      .post(film)
      .pipe(tap(() => this.goBack()));
  }

  update(film: Film): void {
    this.films$ = this.filmService
      .update(film)
      .pipe(tap(() => this.methodesGlobal.afficher('alert-periodique')));
  }

  delete(id: number): void {
    this.films$ = this.filmService
      .delete(id)
      .pipe(tap(() => this.goBack()));
  }

  consulter(id: number) {
    return this.filmService.consulter(id);
  }

  async reload(url: string): Promise<boolean> {
    await this.router.navigateByUrl('.', { skipLocationChange: true });
    return this.router.navigateByUrl(url);
  }

  onSubmit(f: NgForm) {
    // @ts-ignore
    const action = document.getElementById('action').value;
    const champs: any = {
      idFilm: this.idFilm,
      modeAchat: '',
      titre: '',
      kanopyID: '',
      realisateur: '',
      production: '',
      annee: '',
      debutLicence: '',
      finLicence: '',
      statut: '',
      note: ''
    };

      for (let key in champs) {
        if (f.value[key]) {
          if(key=='debutLicence' || key=='finLicence'){
            champs[key] = this.methodesGlobal.convertDateObjectToString(f.value[key])
          } else
             champs[key] = f.value[key];
        }
      }
    this.film=champs;

      const donneesValider: any = { 'titre': this.film.titre, 'modeAchat': this.film.modeAchat };
      switch (action) {
        case 'save':
          if (this.methodesGlobal.validationDonneesForm(donneesValider)) {
            this.onFermeModal();
            this.update(this.film);
            setTimeout(() => this.reload('/film/' + this.idFilm), 1500);
          }
          break;
        case 'add':
          if (this.methodesGlobal.validationDonneesForm(donneesValider)) {
            this.onFermeModal();
            this.post(this.film);
          }
          break;
      }
  }

  onFermeModal() {
    this.closebutton.nativeElement.click();
  }
}
