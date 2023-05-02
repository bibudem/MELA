import {Component,  OnInit, ViewChild} from "@angular/core";
import {Router} from "@angular/router";
import { Observable } from "rxjs";
import { Film } from "src/app/models/Film";
import { tap } from "rxjs/operators";
import {MonographieFormulaireService} from "../../../services/monographie-formulaire.service";
import { ActivatedRoute } from "@angular/router";
//directives pour le consulter
import { NgForm} from '@angular/forms';
import {MethodesGlobal} from "../../../lib/MethodesGlobal";
import {ListeChoixOptions} from "../../../lib/ListeChoixOptions";
import {TranslateService} from "@ngx-translate/core";
import {Location} from '@angular/common';
import {FilmFormulaireService} from "../../../services/film-formulaire.service";

@Component({
  selector: "app-film-consulter",
  templateUrl: "./film-consulter.component.html",
  styleUrls: ["./film-consulter.component.css"],
})
export class FilmConsulterComponent implements OnInit {

  [x: string]: any;
//*********Section variables*****************************************//

  films$: Observable<any[]> | undefined;
  //creation d'objet avec la liste des periodiques
  // @ts-ignore
  film: Film = {};
  idFilm: number = 0;

  //importer les fonctions global
  methodesGlobal: MethodesGlobal = new MethodesGlobal();

  listeDonnes: any = [];

  //creer la liste des plateforme
  fournissuers$: Observable<any> | undefined;

  listeFournissuers: any = [];

  ifAdmin=false;

  nomFournisseur='';

  expirer=false;


  constructor(private filmService: FilmFormulaireService,
              private monographieFormulaireService: MonographieFormulaireService,
              private route: ActivatedRoute,
              private router: Router,
              private translate: TranslateService,
              private _location: Location) {}

  ngOnInit(): void {
    //ajout de niveau de securité
    this.ifAdmin=this.methodesGlobal.ifAdminFunction();

    if(this.route.snapshot.paramMap.get("id")){
      this.idFilm = Number(this.route.snapshot.paramMap.get("id"));
      //prendre la fiche
      if(this.idFilm){
        this.remplireFiche(this.idFilm);
      }
    }else {
      this.reload('/404');
    }

    //liste fournisseurs
    this.creerTableauFournisseurs();

  }

  //remplire la fiche de periodique
  async remplireFiche(id:number){

    this.films$ = this.consulter(id);
    await this.films$.subscribe(res => {
      //creation d'objet periodique
      this.film =res[0];
      //valider si expirer
      if(this.film.finLicence){
        const dateLicence = new Date(this.film.finLicence);
        const now = new Date()
        if(dateLicence <  now){
          this.expirer=true;
        }
      }
    });
  }

  //consulter une fiche
  consulter(id: number) {
    return this.filmService.consulter(id)
  }

  async reload(url:string): Promise<boolean> {
    await this.router.navigateByUrl('.', { skipLocationChange: true });
    return this.router.navigateByUrl(url);
  }

//chercher la liste des fournisseurs
  async creerTableauFournisseurs() {
    try {
      this.fournissuers$ = this.monographieFormulaireService.fetchAllFournissuers();
      // @ts-ignore
      await this.fournissuers$.toPromise().then(res => {
        for (let i = 0; i < res.length; i++) {
          if(res[i].idFournisseur==this.film.fournisseur){
             this.nomFournisseur=res[i].nom;
          }
          this.listeFournissuers[i]={
            "id":res[i].idFournisseur,
            "nom":res[i].nom
          }
        }
      });
    } catch(err) {
      console.error(`Error : ${err.Message}`);
    }
  }
  //return historique page
  backClicked() {
    this._location.back();
  }
}

