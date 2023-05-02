import {Component,  OnInit, ViewChild} from "@angular/core";
import {Router} from "@angular/router";
import { Observable } from "rxjs";
import { Revue } from "src/app/models/Revue";
import { tap } from "rxjs/operators";
import {MonographieFormulaireService} from "../../../services/monographie-formulaire.service";
import { ActivatedRoute } from "@angular/router";
//directives pour le consulter
import { NgForm} from '@angular/forms';
import {MethodesGlobal} from "../../../lib/MethodesGlobal";
import {ListeChoixOptions} from "../../../lib/ListeChoixOptions";
import {TranslateService} from "@ngx-translate/core";
import {Location} from '@angular/common';
import {RevueFormulaireService} from "../../../services/revue-formulaire.service";
import {OutilsService} from "../../../services/outils.service";

@Component({
  selector: "app-revue-consulter",
  templateUrl: "./revue-consulter.component.html",
  styleUrls: ["./revue-consulter.component.css"],
})
export class RevueConsulterComponent implements OnInit {

  [x: string]: any;
//*********Section variables*****************************************//

  //titre boutton
  bouttonAction='';

  revues$: Observable<any[]> | undefined;
  // @ts-ignore
  revue: Revue = {};
  idRevue: number = -1;

  //importer les fonctions global
  methodesGlobal: MethodesGlobal = new MethodesGlobal();

  listeDonnes: any = [];

  //creer la liste des plateforme
  fournissuers$: Observable<any> | undefined;

  listeFournissuers: any = [];

  ifAdmin=false;

  nomFournisseur='';

  constructor(private revueService: RevueFormulaireService,
              private monographieFormulaireService: MonographieFormulaireService,
              private route: ActivatedRoute,
              private router: Router,
              private translate: TranslateService,
              private outilsService: OutilsService,
              private _location: Location) {}

  ngOnInit(): void {
    //ajout de niveau de securité
    this.ifAdmin=this.methodesGlobal.ifAdminFunction()

    if(this.route.snapshot.paramMap.get("id")!='add'){
      this.idRevue = Number(this.route.snapshot.paramMap.get("id"));
      //prendre la fiche
      if(this.idRevue){
        this.remplireFiche(this.idRevue);
        this.conditionIdRevue=true;
      } else {
        this.reload('/404');
      }
    }

    //liste des fournisseurs
    this.creerTableauFournisseurs();


  }
  //return historique page
  backClicked() {
    this._location.back();
  }
  //remplire la fiche de periodique
  async remplireFiche(id:number){

    this.revues$ = this.consulter(id);
    // @ts-ignore
    await this.revues$.subscribe(res => {
      //creation d'objet periodique
      this.revue =res[0];
    });

  }

  //retour sur la liste des periodiques
  goBack(): void {
      this.router.navigate(['/monographies/liste']);
  }

  //consulter une fiche
  consulter(id: number) {
    //console.log(id);
    return this.revueService.consulter(id)
  }

  async reload(url: string): Promise<boolean> {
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
          if(res[i].idFournisseur==this.revue.fournisseur){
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

}

