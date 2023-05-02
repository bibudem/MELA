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
import {NgbDate, NgbDateStruct} from "@ng-bootstrap/ng-bootstrap";
import {RevueFormulaireService} from "../../../services/revue-formulaire.service";
import {isNumber, padNumber, toInteger} from "@ng-bootstrap/ng-bootstrap/util/util";
import {OutilsService} from "../../../services/outils.service";

@Component({
  selector: "app-revue-form",
  templateUrl: "./revue-form.component.html",
  styleUrls: ["./revue-form.component.css"],
})
export class RevueFormComponent implements OnInit {

  [x: string]: any;
//*********Section variables*****************************************//

  //titre boutton
  bouttonAction='';

  revues$: Observable<any[]> | undefined;
  //creation d'objet avec la liste des periodiques
  // @ts-ignore
  revue: Revue = {};
  idRevue: number = -1;

  //importer les fonctions global
  methodesGlobal: MethodesGlobal = new MethodesGlobal();

  //importer les liste des choix
  listeChoixOptions: ListeChoixOptions = new ListeChoixOptions();

  listeDonnes: any = [];

  listeFournissuers: any = [];

  //creer la liste des plateforme
  fonds$: Observable<any> | undefined;

  listeFonds: any = [];

  arrayAnnee:any =[];

  periodeAnnees:any =[];

  conditionIdRevue=false;

  action='add';

  ifAdmin=false;

  placeholderPubPapier='yyyy-mm-jj';

  placeholderPubLigne='yyyy-mm-jj';

  placeholderSelDate='yyyy-mm-jj';

  nomFournisseur='';

  selectfonds:any=[];
  // @ts-ignore
  @ViewChild('closebutton') closebutton:any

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

    //recouperer le bon titre du bouton
    this.translate.get('btn-ajouter').subscribe((res: string) => {
      this.bouttonAction=res;
    });
    //afficher le bon bouton
    this.methodesGlobal.afficher('addBoutton');
    this.methodesGlobal.nonAfficher('saveBoutton');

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

    if(this.route.snapshot.paramMap.get("id")=='add'){
      this.conditionIdRevue=false;
      this.action='add';
      this.idRevue=0;
    }

    //annee
    this.anneeOptions();

    //liste des fournisseurs
    this.methodesGlobal.creerTableauFournisseurs(this.listeFournissuers,this.monographieFormulaireService);
    //console.log(this.listeFournissuers)
    //liste de fonds
    this.creerTableauFons()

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

    this.revues$ = this.consulter(id);
    // @ts-ignore
    await this.revues$.subscribe(res => {
      //creation d'objet periodique
      this.revue =res[0];
      //console.log(this.revue.publication)
      if(this.revue.publicationEnPapier){
        this.placeholderPubPapier=this.revue.publicationEnPapier;
      }
      if(this.revue.publicationEnLigne){
        this.placeholderPubLigne=this.revue.publicationEnLigne;
      }
      if(this.revue.selectionDate){
        this.placeholderSelDate=this.revue.selectionDate;
      }
      //recouperer les données a multichoix des differents fonds
      let fondsP=res[0].fond.split(',')
      for(let ft of fondsP){
        if(ft!='')
          this.selectfonds.push(ft)
      }
      this.revue.fond= this.selectfonds
      //console.log(this.periodique.fonds)
      //console.log(this.revue);
      //conserver le titre et l'id de la periodique
      localStorage.setItem('titrePeridique',this.revue.titre);
      localStorage.setItem('idRevue',this.revue.idRevue.toString());
    });

  }

  //retour sur la liste des periodiques
  goBack(): void {
      this.router.navigate(['/monographies/liste']);
  }

  //fonction pour inserer
  post(revue:Revue): void {
    this.revues$ = this.revueService
      .post(revue)
      .pipe(tap(() => (this.goBack())));
  }

//mise a jour du formulaire
  update(revue:Revue): void {
    console.log(revue)
    this.revues$ = this.revueService
      .update(revue)
      .pipe(tap(() => (this.methodesGlobal.afficher('alert-periodique'))));
  }
//supprimer un enregistrement
  delete(id: number): void {
    this.revues$ = this.revueService
      .delete(id)
      .pipe(tap(() => (this.goBack())));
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

//fonction pour valider
  onSubmit(f: NgForm) {
    // @ts-ignore
    let action=document.getElementById('action').value

        if(f.value.idRevue)
        this.revue.idRevue=f.value.idRevue

        if(f.value.titre)
          this.revue.titre=f.value.titre
        else this.revue.titre=''

        if(f.value.fournisseur)
          this.revue.fournisseur=f.value.fournisseur
        else this.revue.fournisseur=''

        if(f.value.ISBN)
          this.revue.ISBN=f.value.ISBN
        else this.revue.ISBN=''

        if(f.value.EISBN)
          this.revue.EISBN=f.value.EISBN
        else this.revue.EISBN=''

        if(f.value.periodeBudgetaire)
          this.revue.periodeBudgetaire=f.value.periodeBudgetaire
        else this.revue.periodeBudgetaire=''

        if(f.value.selectionDate)
          this.revue.selectionDate=this.methodesGlobal.convertDateObjectToString(f.value.selectionDate)
        else this.revue.selectionDate=''
        //objet date
        if(f.value.publicationEnPapier){
          this.revue.publicationEnPapier=this.methodesGlobal.convertDateObjectToString(f.value.publicationEnPapier);
          this.placeholder=this.revue.publicationEnPapier;
        }
        else this.revue.publicationEnPapier=''

        if(f.value.publicationEnLigne){
          this.revue.publicationEnLigne=this.methodesGlobal.convertDateObjectToString(f.value.publicationEnLigne);
          this.placeholder=this.revue.publicationEnLigne;
        }
        else this.revue.publicationEnLigne=''

        if(f.value.type)
          this.revue.type=f.value.type
        else this.revue.type=''

        if(f.value.categorie)
          this.revue.categorie=f.value.categorie
        else this.revue.categorie=''

        if(f.value.programme)
          this.revue.programme=f.value.programme
        else this.revue.programme=''

        if(f.value.fond)
          this.revue.fond=this.methodesGlobal.multiValeurCreator(f.value.fond)
        else this.revue.fond=''

        if(f.value.noteFond)
          this.revue.noteFond=f.value.noteFond
        else this.revue.noteFond=''

        if(f.value.secteur)
          this.revue.secteur=f.value.secteur
        else this.revue.secteur=''

        if(f.value.prix)
          this.revue.prix=f.value.prix
        else this.revue.prix=''

        if(f.value.bibliotheque)
          this.revue.bibliotheque=f.value.bibliotheque
        else this.revue.bibliotheque=''

        if(f.value.auteur)
          this.revue.auteur=f.value.auteur
        else this.revue.auteur=''

        if(f.value.editeur)
          this.revue.editeur=f.value.editeur
        else this.revue.editeur=''

        if(f.value.edition)
          this.revue.edition=f.value.edition
        else this.revue.edition=''

        if(f.value.sujet)
          this.revue.sujet=f.value.sujet
        else this.revue.sujet=''

        if(f.value.DOI)
          this.revue.DOI=f.value.DOI
        else this.revue.DOI=''

        if(f.value.nbrUsagers)
          this.revue.nbrUsagers=f.value.nbrUsagers
        else this.revue.nbrUsagers=''

        if(f.value.nbrExemplaire)
          this.revue.nbrExemplaire=f.value.nbrExemplaire
        else this.revue.nbrExemplaire=''


    //definir les champs obligatoire
    let donnesValider:any={'titre':this.revue.titre,',fournisseur':this.revue.fournisseur}

        switch (action){
          case 'save':
            if(this.methodesGlobal.validationDonneesForm(donnesValider)){
               this.onFermeModal();
               this.update(this.revue);
                let that=this;
                setTimeout(function(){
                  that.reload('/monographie/'+that.idRevue);
                }, 1500);
              }
            break;
          case 'add':
            if(this.methodesGlobal.validationDonneesForm(donnesValider)){
               this.onFermeModal()
               this.post(
              {
                'idRevue':0,
                'ISBN':this.revue.ISBN,
                'EISBN':this.revue.EISBN,
                'titre':this.revue.titre,
                'fournisseur':this.revue.fournisseur,
                'publicationEnPapier':this.revue.publicationEnPapier,
                'publicationEnLigne':this.revue.publicationEnLigne,
                'type':this.revue.type,
                'categorie':this.revue.categorie,
                'programme':this.revue.programme,
                'secteur':this.revue.secteur,
                'fond':this.revue.fond,
                'noteFond':this.revue.noteFond,
                'prix':this.revue.prix,
                'bibliotheque':this.revue.bibliotheque,
                'periodeBudgetaire':this.revue.periodeBudgetaire,
                'selectionDate':this.revue.selectionDate,
                'auteur':this.revue.auteur,
                'editeur':this.revue.editeur,
                'edition':this.revue.edition,
                'sujet':this.revue.sujet,
                'DOI':this.revue.DOI,
                'nbrUsagers':this.revue.nbrUsagers,
                'nbrExemplaire':this.revue.nbrExemplaire,
              })
            }
            break;

        }

  }


  //fermer le modal une fois envoyer les données
  onFermeModal() {
    this.closebutton.nativeElement.click();
  }


  //chercher la liste de fonds
  async creerTableauFons() {
    try {
      this.fonds$ = this.outilsService.allFonds();
      // @ts-ignore
      await this.fonds$.toPromise().then(res => {
        for (let i = 0; i < res.length; i++) {
          if(res[i].idFond==this.revue.fond){
            this.titreFond=res[i].titre;
          }
          this.listeFonds[i]={
            "id":res[i].idFond,
            "nom":res[i].titre
          }
        }
      });
    } catch(err) {
      console.error(`Error : ${err.Message}`);
    }
  }

  //creation du select d'année a partir de 2019
  anneeOptions(){
    let anneeNow=new Date().getFullYear();
    let anneePeriod=anneeNow;
    let i=0;
    while(i <=(anneeNow-2019)){
      this.arrayAnnee[i]=anneeNow-i;
      this.periodeAnnees[i]=anneePeriod+'-'+(anneePeriod-1);
      anneePeriod=anneePeriod-1;
      i++;
    }
  }
}

