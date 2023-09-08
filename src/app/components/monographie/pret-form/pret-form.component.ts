import {Component,  OnInit, ViewChild} from "@angular/core";
import {Router} from "@angular/router";
import { Observable } from "rxjs";
import { Pret } from "src/app/models/Pret";
import { tap } from "rxjs/operators";
import {MonographieFormulaireService} from "../../../services/monographie-formulaire.service";
import { ActivatedRoute } from "@angular/router";
import { NgForm} from '@angular/forms';
import {MethodesGlobal} from "../../../lib/MethodesGlobal";
import {TranslateService} from "@ngx-translate/core";
import {Location} from '@angular/common';
import {OutilsService} from "../../../services/outils.service";
import {PretFormulaireService} from "../../../services/pret-formulaire.service";
import { ListeChoixOptions } from "src/app/lib/ListeChoixOptions";

@Component({
  selector: "app-pret-form",
  templateUrl: "./pret-form.component.html",
  styleUrls: ["./pret-form.component.css"],
})
export class PretFormComponent implements OnInit {

  [x: string]: any;
//*********Section variables*****************************************//

  //titre boutton
  bouttonAction='';

  prets$: Observable<any[]> | undefined;
  //creation d'objet avec la liste des periodiques
  // @ts-ignore
  pret: Pret = {};
  idPret: number = -1;

  //importer les fonctions global
  methodesGlobal: MethodesGlobal = new MethodesGlobal();

  //importer les liste des choix
  listeChoixOptions: ListeChoixOptions = new ListeChoixOptions();

  listeDonnes: any = [];

  listeFonds: any = [];

  arrayAnnee:any =[];

  periodeAnnees:any =[];

  conditionIdPret=false;

  action='add';

  ifAdmin=false;

  placeholderDateExp='yyyy-mm-jj';

  placeholderDateEpuisement='yyyy-mm-jj';

  placeholderDateAcquisition='yyyy-mm-jj';

  listeModeAchat: any = [];

  @ViewChild('closebutton') closebutton:any

  constructor(private pretService: PretFormulaireService,
              private monographieFormulaireService: MonographieFormulaireService,
              private route: ActivatedRoute,
              private router: Router,
              private translate: TranslateService,
              private outilsService: OutilsService,
              private _location: Location) {}

  ngOnInit(): void {
    //ajout de niveau de securité
    this.ifAdmin=this.methodesGlobal.ifAdminFunction();
    //ajout de niveau de securité
    if(!this.methodesGlobal.ifAdminFunction()){
      this.router.navigate(['/not-acces']);
    }

    //recouperer le bon titre du bouton
    this.translate.get('btn-ajouter').subscribe((res: string) => {
      this.bouttonAction=res;
    });
    //afficher le bon bouton
    this.methodesGlobal.afficher('addBoutton');
    this.methodesGlobal.nonAfficher('saveBoutton');

    if(this.route.snapshot.paramMap.get("id")!='add'){
      this.idPret = Number(this.route.snapshot.paramMap.get("id"));
      //prendre la fiche
      if(this.idPret){
        this.remplireFiche(this.idPret);
        this.conditionIdPret=true;
      } else {
        this.reload('/404');
      }
    }
    this.methodesGlobal.creerTbModes(this.listeModeAchat, this.outilsService);

    if(this.route.snapshot.paramMap.get("id")=='add'){
      this.conditionIdPret=false;
      this.action='add';
      this.idPret=0;
    }

  }
  //return historique page
  backClicked() {
    this._location.back();
  }
  //remplire la fiche de periodique
  async remplireFiche(id:number){
    //action update
    this.action='save'
    //changer le texte pour le boutton
    //recouperer le bon titre du bouton
    this.translate.get('btn-enregistrer').subscribe((res: string) => {
      this.bouttonAction=res;
    });
    //cacher le boutton add
    this.methodesGlobal.nonAfficher('addBoutton');
    this.methodesGlobal.afficher('saveBoutton');

    this.prets$ = this.consulter(id);
    // @ts-ignore
    await this.prets$.subscribe(res => {
      //creation d'objet periodique
      this.pret =res[0];

      if(this.pret.dateExpiration){
        this.placeholderDateExp=this.pret.dateExpiration;
      }
      if(this.pret.dateEpuisement){
        this.placeholderDateEpuisement=this.pret.dateEpuisement;
      }
      if(this.pret.dateAcquisition){
        this.placeholderDateAcquisition=this.pret.dateAcquisition;
      }
      //conserver le titre et l'id de la periodique
      localStorage.setItem('titrePret',this.pret.titre);
      localStorage.setItem('idPret',this.pret.idPret.toString());
    });

  }

  //retour sur la liste des periodiques
  goBack(): void {
      this.router.navigate(['/monographies/liste']);
  }

  //fonction pour inserer
  post(pret:Pret): void {
    this.prets$ = this.pretService
      .post(pret)
      .pipe(tap(() => (this.goBack())));
  }

//mise a jour du formulaire
  update(pret:Pret): void {
    console.log(pret)
    this.prets$ = this.pretService
      .update(pret)
      .pipe(tap(() => (this.methodesGlobal.afficher('alert-formulaire'))));
  }
//supprimer un enregistrement
  delete(id: number): void {
    this.prets$ = this.pretService
      .delete(id)
      .pipe(tap(() => (this.goBack())));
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

//fonction pour valider
  onSubmit(f: NgForm) {
    // @ts-ignore
    const action = document.getElementById('action').value;
    const champs: any = {
      idPret: this.idPret,
      modeAchat: '',
      titre: '',
      auteur: '',
      editeur: '',
      ISBN: '',
      format: '',
      prix: '',
      nombrePretAutorises: '',
      nombrePretSimulAutorises: '',
      dateAcquisition:'',
      dateExpiration: '',
      dateEpuisement: '',
      exemplairesActifs: '',
      statut: '',
      note: ''
    };

    for (let key in champs) {
      if (f.value[key]) {
        if(key=='dateExpiration' || key=='dateAcquisition' || key=='dateEpuisement'){
          champs[key] = this.methodesGlobal.convertDateObjectToString(f.value[key])
        } else
          champs[key] = f.value[key];
      }
    }
    this.pret=champs;

    const donneesValider: any = { 'titre': this.pret.titre, 'modeAchat': this.pret.modeAchat };
    switch (action) {
      case 'save':
        if (this.methodesGlobal.validationDonneesForm(donneesValider)) {
          this.onFermeModal();
          this.update(this.pret);
          setTimeout(() => this.reload('/pret/' + this.idPret), 1500);
        }
        break;
      case 'add':
        if (this.methodesGlobal.validationDonneesForm(donneesValider)) {
          this.onFermeModal();
          this.post(this.pret);
        }
        break;
    }
  }
  //fermer le modal une fois envoyer les données
  onFermeModal() {
    this.closebutton.nativeElement.click();
  }

}

