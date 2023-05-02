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
import { NgbAlertModule, NgbDatepickerModule, NgbDateStruct, NgbInputDatepicker } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: "app-film-form",
  templateUrl: "./film-form.component.html",
  styleUrls: ["./film-form.component.css"],
})
export class FilmFormComponent implements OnInit {

  [x: string]: any;
//*********Section variables*****************************************//

  //titre boutton
  bouttonAction='';

  films$: Observable<any[]> | undefined;
  //creation d'objet avec la liste des periodiques
  // @ts-ignore
  film: Film = {};
  idFilm: number = 0;

  //importer les fonctions global
  methodesGlobal: MethodesGlobal = new MethodesGlobal();

  //importer les liste des choix
  listeChoixOptions: ListeChoixOptions = new ListeChoixOptions();


  listeDonnes: any = [];

  selectFournisseurs: any = [];

  arrayAnnee:any =[];

  periodeAnnees:any =[];


  action='add';

  ifAdmin=false;

  conditionIdFilm=false;

  placeholderDebut='yyyy-mm-jj';

  placeholderFin='yyyy-mm-jj';

  nomFournisseur='';


  listeFournissuers: any = [];


  // @ts-ignore
  @ViewChild('closebutton') closebutton:any;

  constructor(private filmService: FilmFormulaireService,
              private monographieFormulaireService: MonographieFormulaireService,
              private route: ActivatedRoute,
              private router: Router,
              private translate: TranslateService,
              private _location: Location,) {}

  ngOnInit(): void {
    //ajout de niveau de securité
    this.ifAdmin=this.methodesGlobal.ifAdminFunction();

    //recouperer le bon titre du bouton
    this.translate.get('btn-ajouter').subscribe((res: string) => {
      this.bouttonAction=res;
    });
    //afficher le bon bouton
    this.methodesGlobal.afficher('addBoutton');
    this.methodesGlobal.nonAfficher('saveBoutton');

    if(this.route.snapshot.paramMap.get("id")!='add'){
      this.idFilm = Number(this.route.snapshot.paramMap.get("id"));
      //prendre la fiche
      if(this.idFilm){
        this.remplireFiche(this.idFilm);
        this.conditionIdFilm=true;
      }
      else {
        this.reload('/404');
      }
    }

    if(this.route.snapshot.paramMap.get("id")=='add'){
      this.conditionIdFilm=false;
      this.action='add';
      this.idFilm=0;
    }
    //annee
    this.arrayAnnee=this.methodesGlobal.anneeOptions();
    //info fournisseurs
    this.methodesGlobal.creerTableauFournisseurs(this.listeFournissuers,this.monographieFormulaireService);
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

    this.films$ = this.consulter(id);
    // @ts-ignore
    await this.films$.subscribe(res => {
      //creation d'objet periodique
      this.film =res[0];
      if(this.film.debutLicence){
        this.placeholderDebut=this.film.debutLicence;
      }
      if(this.film.finLicence){
        this.placeholderFin=this.film.finLicence;
      }

      //console.log(this.film);
      //conserver le titre et l'id de la periodique
      localStorage.setItem('titrePeridique',this.film.titre);
      localStorage.setItem('idRevue',this.film.idFilm.toString());
    });

  }

  //retour sur la liste des periodiques
  goBack(): void {
      this.router.navigate(['/monographies/liste']);
  }

  //fonction pour inserer
  post(film:Film): void {
    this.films$ = this.filmService
      .post(film)
      .pipe(tap(() => (this.goBack())));
  }

//mise a jour du formulaire
  update(film:Film): void {
    this.films$ = this.filmService
      .update(film)
      .pipe(tap(() => (this.methodesGlobal.afficher('alert-periodique'))));
  }
//supprimer un enregistrement
  delete(id: number): void {
    this.films$ = this.filmService
      .delete(id)
      .pipe(tap(() => (this.goBack())));
  }
  //consulter une fiche
  consulter(id: number) {
    //console.log(id);
    return this.filmService.consulter(id)
  }

  async reload(url: string): Promise<boolean> {
    await this.router.navigateByUrl('.', { skipLocationChange: true });
    return this.router.navigateByUrl(url);
  }

//fonction pour valider
  onSubmit(f: NgForm) {
    // @ts-ignore
    let action=document.getElementById('action').value

        if(f.value.idFilm)
        this.film.idFilm=f.value.idFilm

        if(f.value.kanopyID)
          this.film.kanopyID=f.value.kanopyID
        else this.film.kanopyID=''

        if(f.value.titre)
          this.film.titre=f.value.titre
        else this.film.titre=''

        if(f.value.fournisseur)
          this.film.fournisseur=f.value.fournisseur
        else this.film.fournisseur=''

        if(f.value.debutLicence){
          this.film.debutLicence=this.methodesGlobal.convertDateObjectToString(f.value.debutLicence)
          this.placeholderDebut=this.film.debutLicence;
        }
        else this.film.debutLicence=''

        if(f.value.finLicence){
          this.film.finLicence=this.methodesGlobal.convertDateObjectToString(f.value.finLicence);
          this.placeholderFin=this.film.finLicence;
        }
        else this.film.finLicence=''

        if(f.value.annee)
          this.film.annee=f.value.annee
        else this.film.annee=''
        //objet date
        if(f.value.realisateur)
          this.film.realisateur=f.value.realisateur
        else this.film.realisateur=''

        if(f.value.production)
          this.film.production=f.value.production
        else this.film.production=''

        if(f.value.sujet)
          this.film.sujet=f.value.sujet
        else this.film.sujet=''

        if(f.value.programme)
          this.film.programme=f.value.programme
        else this.film.programme=''

        if(f.value.langue)
          this.film.langue=f.value.langue
        else this.film.langue=''

    //definir les champs obligatoire
    let donnesValider:any={'titre':this.film.titre}

        switch (action){
          case 'save':
            if(this.methodesGlobal.validationDonneesForm(donnesValider)){
               this.onFermeModal();
               this.update(this.film);
                let that=this;
                setTimeout(function(){
                  that.reload('/film/'+that.idFilm);
                }, 1500);
              }
            break;
          case 'add':
            if(this.methodesGlobal.validationDonneesForm(donnesValider)){
               this.onFermeModal()
               this.post({
                 'idFilm':0,
                 'titre':this.film.titre,
                 'fournisseur':this.film.fournisseur,
                 'kanopyID':this.film.kanopyID,
                 'annee':this.film.annee,
                 'debutLicence':this.film.debutLicence,
                 'finLicence':this.film.finLicence,
                 'realisateur':this.film.realisateur,
                 'production':this.film.production,
                 'sujet':this.film.sujet,
                 'programme':this.film.programme,
                 'langue':this.film.langue})
            }
            break;

        }

  }
  //fermer le modal une fois envoyer les données
  onFermeModal() {
    this.closebutton.nativeElement.click();
  }

}

