import {Component,  OnInit, ViewChild} from "@angular/core";
import {Router} from "@angular/router";
import { Observable } from "rxjs";
import { Film } from "src/app/models/Film";
import {MonographieFormulaireService} from "../../../services/monographie-formulaire.service";
import { ActivatedRoute } from "@angular/router";
//directives pour le consulter
import {MethodesGlobal} from "../../../lib/MethodesGlobal";
import {ListeChoixOptions} from "../../../lib/ListeChoixOptions";
import {TranslateService} from "@ngx-translate/core";
import {Location} from '@angular/common';
import {FilmFormulaireService} from "../../../services/film-formulaire.service";
import { OutilsService } from "../../../services/outils.service";
import { ChangeDetectorRef } from '@angular/core';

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

  ifAdmin=false;

  // Liste des modes d'achat (non typée ici)
  listeModeAchat: any = {};

  // Nom du mode
  nomMode = "";

  expirer=false;

  dateM = null;

  constructor(private filmService: FilmFormulaireService,
              private monographieFormulaireService: MonographieFormulaireService,
              private route: ActivatedRoute,
              private router: Router,
              private translate: TranslateService,
              private _location: Location,
              private outilsService: OutilsService,
              private changeDetectorRef: ChangeDetectorRef) {}

  ngOnInit(): void {
    //ajout de niveau de securité
    this.ifAdmin=this.methodesGlobal.ifAdminFunction();

    if(this.route.snapshot.paramMap.get("id")){
      this.idFilm = Number(this.route.snapshot.paramMap.get("id"));
      //prendre la fiche
      if(this.idFilm){
        // remplire la fiche
        this.remplireFiche(this.idFilm);
      }
    }else {
      this.reload('/404');
    }

  }

  //remplire la fiche de periodique
  async remplireFiche(id:number){

    this.films$ = this.consulter(id);
    // Créer la liste des modes d'achat
    await this.methodesGlobal.creerTbModes(this.listeModeAchat, this.outilsService);

    await this.films$.subscribe(res => {
      //creation d'objet periodique
      this.film =res[0];
      this.dateM=res[0].dateM;
      //valider si expirer
      if(this.film.finLicence){
        const dateLicence = new Date(this.film.finLicence);
        const now = new Date()
        if(dateLicence <  now){
          this.expirer=true;
        }
      }
      // Chercher le nom du mode d'achat correspondant dans la liste
      for (const key in this.listeModeAchat) {
        if (this.listeModeAchat.hasOwnProperty(key)) {
          const rep = this.listeModeAchat[key];
          if (this.film.modeAchat == rep.id) {
            this.nomMode = rep.nom;
            break; // Arrêter la boucle une fois que le mode d'achat est trouvé
          }
        }
      }

      // Forcer la mise à jour du component si nécessaire
      this.changeDetectorRef.detectChanges();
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

  //return historique page
  backClicked() {
    this._location.back();
  }
}

