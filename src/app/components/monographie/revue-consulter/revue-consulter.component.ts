import { Component, OnInit, ViewChild } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { Observable } from "rxjs";
import { Revue } from "src/app/models/Revue";
import { MonographieFormulaireService } from "../../../services/monographie-formulaire.service";
import { MethodesGlobal } from "../../../lib/MethodesGlobal";
import { TranslateService } from "@ngx-translate/core";
import { Location } from "@angular/common";
import { RevueFormulaireService } from "../../../services/revue-formulaire.service";
import { OutilsService } from "../../../services/outils.service";
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: "app-revue-consulter",
  templateUrl: "./revue-consulter.component.html",
  styleUrls: ["./revue-consulter.component.css"],
})
export class RevueConsulterComponent implements OnInit {
  // Titre du bouton
  bouttonAction = "";

  // Observable pour les revues
  revues$: Observable<any[]> | undefined;

  // Objet revue
  // @ts-ignore
  revue: Revue = {};

  // Identifiant de la revue
  idRevue: number = -1;

  // Instance de MethodesGlobal
  methodesGlobal: MethodesGlobal = new MethodesGlobal();

  // Liste de données (non typée ici)
  listeDonnes: any = [];

  // Indicateur d'administrateur
  ifAdmin = false;

  // Liste des modes d'achat (non typée ici)
  listeModeAchat: any = {};

  // Nom du mode
  nomMode = "";

  dateM = null;


  constructor(
    private revueService: RevueFormulaireService,
    private monographieFormulaireService: MonographieFormulaireService,
    private route: ActivatedRoute,
    private router: Router,
    private translate: TranslateService,
    private outilsService: OutilsService,
    private _location: Location,
    private changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Vérifier si l'utilisateur est administrateur
    this.ifAdmin = this.methodesGlobal.ifAdminFunction();

    // Vérifier si l'identifiant de la revue est passé en paramètre
    if (this.route.snapshot.paramMap.get("id") !== "add") {
      // Récupérer l'identifiant de la revue depuis les paramètres de l'URL
      this.idRevue = Number(this.route.snapshot.paramMap.get("id"));

      // Si un identifiant de revue valide est présent, remplir la fiche
      if (this.idRevue) {
        this.remplireFiche(this.idRevue);
      } else {
        // Rediriger vers une page d'erreur si l'identifiant n'est pas valide
        this.reload("/404");
      }
    }
  }

  // Retourner en arrière dans l'historique de navigation
  backClicked() {
    this._location.back();
  }

  async remplireFiche(id: number) {
    // Créer la liste des modes d'achat
    await this.methodesGlobal.creerTbModes(this.listeModeAchat, this.outilsService);

    // Consulter la revue par son identifiant
    this.revues$ = this.consulter(id);

    // Attendre la réponse de la requête et récupérer la première revue
    const res = await this.revues$.toPromise();
    if (res) {
      this.revue = res[0];
      this.dateM = res[0].dateM;
    }
    
    // Chercher le nom du mode d'achat correspondant dans la liste
    for (const key in this.listeModeAchat) {
      if (this.listeModeAchat.hasOwnProperty(key)) {
        const rep = this.listeModeAchat[key];
        if (this.revue.modeAchat == rep.id) {
          this.nomMode = rep.nom;
          break; // Arrêter la boucle une fois que le mode d'achat est trouvé
        }
      }
    }

    // Forcer la mise à jour du component si nécessaire
    this.changeDetectorRef.detectChanges();
  }

  // Retourner à la liste des monographies
  goBack(): void {
    this.router.navigate(["/monographies/liste"]);
  }

  // Consulter une fiche par identifiant
  consulter(id: number) {
    return this.revueService.consulter(id);
  }

  // Recharger la page avec une nouvelle URL
  async reload(url: string): Promise<boolean> {
    await this.router.navigateByUrl(".", { skipLocationChange: true });
    return this.router.navigateByUrl(url);
  }
}
