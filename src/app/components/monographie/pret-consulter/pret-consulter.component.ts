import {ChangeDetectorRef, Component, OnInit, ViewChild} from "@angular/core";
import {Router} from "@angular/router";
import { Observable } from "rxjs";
import { Pret } from "src/app/models/Pret";
import {MonographieFormulaireService} from "../../../services/monographie-formulaire.service";
import { ActivatedRoute } from "@angular/router";
import {TranslateService} from "@ngx-translate/core";
import {Location} from '@angular/common';
import {OutilsService} from "../../../services/outils.service";
import {PretFormulaireService} from "../../../services/pret-formulaire.service";
import {MethodesGlobal} from "../../../lib/MethodesGlobal";

@Component({
  selector: "app-pret-consulter",
  templateUrl: "./pret-consulter.component.html",
  styleUrls: ["./pret-consulter.component.css"],
})
export class PretConsulterComponent implements OnInit {

  [x: string]: any;
//*********Section variables*****************************************//

  prets$: Observable<any[]> | undefined;
  //creation d'objet avec la liste des periodiques
  // @ts-ignore
  pret: Pret = {};
  idPret: number = -1;

  //importer les fonctions global
  methodesGlobal: MethodesGlobal = new MethodesGlobal();

  ifAdmin=false;
  // Liste des modes d'achat (non typée ici)
  listeModeAchat: any = {};
  // Nom du mode
  nomMode = "";

  dateM = null;

  constructor(private pretService: PretFormulaireService,
              private monographieFormulaireService: MonographieFormulaireService,
              private route: ActivatedRoute,
              private router: Router,
              private translate: TranslateService,
              private outilsService: OutilsService,
              private _location: Location,
              private changeDetectorRef: ChangeDetectorRef) {}

  ngOnInit(): void {
    //ajout de niveau de securité
    this.ifAdmin=this.methodesGlobal.ifAdminFunction();

    if(this.route.snapshot.paramMap.get("id")!='add'){
      this.idPret = Number(this.route.snapshot.paramMap.get("id"));
      //prendre la fiche
      if(this.idPret){
        this.remplireFiche(this.idPret);
      } else {
        this.reload('/404');
      }
    }

  }
  //return historique page
  backClicked() {
    this._location.back();
  }

  async remplireFiche(id: number) {
    // Créer la liste des modes d'achat
    await this.methodesGlobal.creerTbModes(this.listeModeAchat, this.outilsService);

    // Consulter la revue par son identifiant
    this.prets$ = this.consulter(id);

    // Attendre la réponse de la requête et récupérer la première revue
    const res = await this.prets$.toPromise();
    if (res) {
      this.pret = res[0];
      this.dateM = res[0].dateM;
    }

    // Chercher le nom du mode d'achat correspondant dans la liste
    for (const key in this.listeModeAchat) {
      if (this.listeModeAchat.hasOwnProperty(key)) {
        const rep = this.listeModeAchat[key];
        if (this.pret.modeAchat == rep.id) {
          this.nomMode = rep.nom;
          break; // Arrêter la boucle une fois que le mode d'achat est trouvé
        }
      }
    }

    // Forcer la mise à jour du component si nécessaire
    this.changeDetectorRef.detectChanges();
  }

  //retour sur la liste des periodiques
  goBack(): void {
      this.router.navigate(['/monographies/liste']);
  }

  //consulter une fiche
  consulter(id: number) {
    //console.log(id);
    return this.pretService.consulter(id)
  }

  async reload(url: string): Promise<boolean> {
    await this.router.navigateByUrl('.', { skipLocationChange: true });
    return this.router.navigateByUrl(url);
  }

}

