import {Component, OnInit, ViewChild} from '@angular/core';
import {Observable} from "rxjs";
import {MatPaginator} from "@angular/material/paginator";
import {MethodesGlobal} from "../../../../lib/MethodesGlobal";
import {OutilsService} from "../../../../services/outils.service";
import {TranslateService} from "@ngx-translate/core";
import {MatTableDataSource} from "@angular/material/table";
import {tap} from "rxjs/operators";
import {Router} from "@angular/router";
import {MatSort} from "@angular/material/sort";

@Component({
  selector: 'app-list-modes',
  templateUrl: './list-modes.component.html',
  styleUrls: ['./list-modes.component.css']
})
export class ListModesComponent implements OnInit {
  modes$: Observable<any[]> | undefined;

  modes:any=[]

  //creation d'objet avec la liste des periodiques
  id: string | null | undefined ;
  //les entêts du tableau
  displayedColumns = ['numero', 'nom','dateM','modiffier','supprimer'];
  liste: any = [];
  // @ts-ignore
  dataSource: MatTableDataSource<listeFournisseurs>;

  @ViewChild(MatPaginator) paginator: MatPaginator | any;

  @ViewChild(MatSort)  matSort : MatSort | any;

  //importer les fonctions global
  methodesGlobal: MethodesGlobal = new MethodesGlobal();

  //definir le text pour les boutons
  bouttonAction='';


  constructor(private router: Router,
              private outilsService: OutilsService,
              private translate: TranslateService) { }

  ngOnInit(): void {
    //recouperer courriel d'admin
    this.creerListe();
    //console.log( this.listeFonds)
    //afficher le bon bouton
    this.methodesGlobal.afficher('add-boutton');
    this.methodesGlobal.nonAfficher('save-boutton');
    //cacher div notification
    this.methodesGlobal.nonAfficher('alert-add');

    //ajout de niveau de securité
    if(!this.methodesGlobal.ifAdminFunction()){
      this.router.navigate(['/not-acces']);
    }
  }

  //fonction doit etre async pour attendre la reponse de la bd
  async creerListe() {
    try {

      //recouperer le bon titre du bouton
      this.translate.get('btn-ajouter').subscribe((res: string) => {
        this.bouttonAction=res;
      });
        this.modes$ = await this.allMode();
        await this.modes$.toPromise().then(res => {
          if(res!== undefined){
            for (let i = 0; i < res.length; i++) {
              this.modes[i]={
                'numero':i+1,
                'id':res[i].id,
                'nom':res[i].nom,
                'programmes':res[i].programmes,
                'note':res[i].note ,
                'dateA':res[i].dateA,
                'dateM':res[i].dateMf
              }
            }
          }

          //console.log( this.fournisseur)
          // Redéfinir le contenu de la table avec la pagination est la recherche une fois que le resultat de la bd est returné
          this.dataSource = new MatTableDataSource(this.modes);
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.matSort;

        });
    } catch(err) {
      console.error(`Error : ${err.Message}`);
      //
    }
  }

  //appliquer modifier fiche
  async apliquerModifier(id:number) {
    //cacher le boutton add
    this.methodesGlobal.nonAfficher('add-boutton');
    this.methodesGlobal.afficher('save-boutton');

    this.modes$ = await this.consulter(id);
    // @ts-ignore
    this.modes$.subscribe(res => {
      this.modes=res[0];
      //changer le texte pour le boutton
      this.translate.get('btn-enregistrer').subscribe((res: string) => {
        this.bouttonAction=res;
      });
      //remplire le formulaire
      if(this.modes){
        // @ts-ignore
        document.getElementById('id').value=this.modes.id;
        // @ts-ignore
        document.getElementById('nom').value=this.modes.nom;
        // @ts-ignore
        document.getElementById('programmes').value=this.modes.programmes;
        // @ts-ignore
        document.getElementById('note').value=this.modes.note;
      }
    });
  }

  //retour sur le profil periodique
  goBack(): void {
    //retour sur la liste des periodiques
    this.router.navigate(['/accueil']);
  }

  //fonction pour inserer
  post(newNom: string,newProgramme:string,newNote:string): void {
    if (!newNom) return;
    this.modes= {
      nom: newNom,
      programme: newProgramme,
      note: newNote
    };
    this.modes$ = this.outilsService
      .postMode(this.modes)
      .pipe(tap(() => (this.rechargeInterface())));
  }

  update(newid:number,newNom: string,newProgramme:string,newNote:string): void {
    if (!newNom) return;
    this.modes= {
      id:newid,
      nom: newNom,
      programme: newProgramme,
      note: newNote
    };
    this.methodesGlobal.afficher('add-boutton');
    //cacher le bouton
    this.methodesGlobal.nonAfficher('save-boutton');

    this.modes$ = this.outilsService
      .updateMode(this.modes)
      .pipe(tap(() => (this.rechargeInterface())));
  }

  delete(id: number): void {
    let textAlert:string='';
    //changer le texte pour le boutton
    this.translate.get('message.supprimer-text').subscribe((res: string) => {
      textAlert=res;
    });
    if(window.confirm(textAlert)) {
      this.modes$ = this.outilsService
        .deleteMode(id)
        .pipe(tap(() => (this.rechargeInterface())));
      //afficher notification
      this.methodesGlobal.afficher('alert-sup-note');
      let that=this;
      setTimeout(function(){
        that.methodesGlobal.nonAfficher('alert-sup-note');
      }, 1500);
    }
  }

  //consulter fiche
  consulter(id: number) {
    console.log(id);
    return this.outilsService.consulterMode(id);
  }
  //recouperer la liste
  allMode(): Observable<any[]> {
    return this.outilsService.allMode();
  }
  //recharge page
  rechargeInterface(){
    let that=this;
    setTimeout(function(){
      that.methodesGlobal.nonAfficher('alert-add');
    }, 2000);
    this.reload('/list-modes');
  }
  async reload(url: string): Promise<boolean> {
    await this.router.navigateByUrl('.', { skipLocationChange: true });
    return this.router.navigateByUrl(url);
  }

}
