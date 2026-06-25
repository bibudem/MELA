import {Component, OnInit, ViewChild} from '@angular/core';
import {Observable} from "rxjs";
import {MatPaginator} from "@angular/material/paginator";
import {MatDialog} from "@angular/material/dialog";
import {MethodesGlobal} from "../../../../lib/MethodesGlobal";
import {OutilsService} from "../../../../services/outils.service";
import {TranslateService} from "@ngx-translate/core";
import {MatTableDataSource} from "@angular/material/table";
import {tap} from "rxjs/operators";
import {Router} from "@angular/router";
import {MatSort} from "@angular/material/sort";
import {ConfirmDialogComponent} from "../../../shared/confirm-dialog.component";

@Component({
  selector: 'app-list-fonds',
  templateUrl: './list-fonds.component.html',
  styleUrls: ['./list-fonds.component.css']
})
export class ListFondsComponent implements OnInit {
  fonds$: Observable<any[]> | undefined;

  fond:any=[];

  //creation d'objet avec la liste des periodiques
  id: string | null | undefined ;
  //les entêts du tableau
  displayedColumns = ['numero', 'titre', 'description', 'dateM', 'actions'];
  listeFonds: any = [];
  // @ts-ignore
  dataSource: MatTableDataSource<listeFonds>;
  @ViewChild(MatPaginator) paginator: MatPaginator | any;

  @ViewChild(MatSort)  matSort : MatSort | any;

  //importer les fonctions global
  methodesGlobal: MethodesGlobal = new MethodesGlobal();

  //definir le text pour les boutons
  bouttonAction='';
  isEditing = false;


  constructor(private router: Router,
              private outilsService: OutilsService,
              private translate: TranslateService,
              private dialog: MatDialog) { }

  ngOnInit(): void {
    this.creerListeFonds();
    this.isEditing = false;

    //ajout de niveau de securité
    if(!this.methodesGlobal.ifAdminFunction()){
      this.router.navigate(['/not-acces']);
    }


  }

  //fonction doit etre async pour attendre la reponse de la bd
  async creerListeFonds() {
    try {

      //recouperer le bon titre du bouton
      this.translate.get('btn-ajouter').subscribe((res: string) => {
        this.bouttonAction=res;
      });
        this.fonds$ = await this.allFonds();
        await this.fonds$.toPromise().then(res => {
          if(res!== undefined){
            for (let i = 0; i < res.length; i++) {
              this.listeFonds[i]={
                'numero':i+1,
                'idFond':res[i].idFond,
                'titre':res[i].titre,
                'description':res[i].description,
                'dateA':res[i].dateA,
                'dateM':res[i].dateM
              }
            }
          }

         // console.log( this.listeFonds)
          // Redéfinir le contenu de la table avec la pagination est la recherche une fois que le resultat de la bd est returné
          this.dataSource = new MatTableDataSource(this.listeFonds);
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.matSort;

        });
    } catch(err) {
      console.error(`Error : ${err.Message}`);
      //
    }
  }

  confirmerEnregistrement(titre: string, description: string, idFond: string): void {
    const titreVal = this.methodesGlobal.getValue(titre);
    if (!titreVal) return;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        titre: this.translate.instant('message.confirmer-titre'),
        message: this.translate.instant('message.confirmer-text'),
        btnLabel: this.isEditing ? this.translate.instant('btn-enregistrer') : this.translate.instant('btn-ajouter'),
        btnIcon: 'fa fa-save',
        btnColor: 'primary',
        hideWarning: true
      }
    });
    ref.afterClosed().subscribe(confirme => {
      if (!confirme) return;
      if (this.isEditing) {
        this.update(this.methodesGlobal.convertNumber(this.methodesGlobal.getValue(idFond)), titreVal, this.methodesGlobal.getValue(description));
      } else {
        this.postFond(titreVal, this.methodesGlobal.getValue(description));
      }
    });
  }

  //appliquer modifier fiche
  async apliquerModifier(id:number) {
    this.isEditing = true;

    this.fonds$ = await this.consulterFond(id);
    this.fonds$.subscribe(res => {
      this.fond=res[0];

      //changer le texte pour le boutton
      this.translate.get('btn-enregistrer').subscribe((res: string) => {
        this.bouttonAction=res;
      });
      //remplire le formulaire

      if(this.fond){
        // @ts-ignore
        document.getElementById('idFond').value=this.fond.idFond;
        // @ts-ignore
        document.getElementById('titre').value=this.fond.titre;
        // @ts-ignore
        document.getElementById('description').value=this.fond.description;
      }

    });
  }

  //retour sur le profil periodique
  goBack(): void {
    //retour sur la liste des periodiques
    this.router.navigate(['/accueil']);
  }

  //fonction pour inserer
  postFond( newTitre: string,newDescription:string): void {
    if (!newTitre) return;
    this.fond= {
      newdescription: newTitre,
      newtitre: newDescription
    };

    this.fonds$ = this.outilsService
      .postFond(this.fond)
      .pipe(tap(() => (this.rechargeInterface())));

  }

  update( idFond:number,newTitre: string,newDescription:string): void {

    if (!newTitre) return;
    this.fond= {
      idFond:idFond,
      newdescription: newTitre,
      newtitre: newDescription
    };

    this.fonds$ = this.outilsService
      .updateFond(this.fond)
      .pipe(tap(() => (this.rechargeInterface())));


  }

  confirmerSuppression(id: number): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        titre: this.translate.instant('message.supprimer-titre'),
        message: this.translate.instant('message.supprimer-text')
      }
    });
    ref.afterClosed().subscribe(confirme => {
      if (confirme) this.deleteFond(id);
    });
  }

  deleteFond(id: number): void {
    this.fonds$ = this.outilsService
      .deleteFond(id)
      .pipe(tap(() => this.rechargeInterface(true)));
  }

  //consulter fiche
  consulterFond(id: number) {
    //console.log(id);
    return this.outilsService.consulterFond(id);

  }
  //recouperer la liste des periodiques
  allFonds(): Observable<any[]> {
    return this.outilsService.allFonds();
  }
  //recharge page
  rechargeInterface(isDelete = false){
    this.listeFonds=[];
    if (isDelete) {
      this.methodesGlobal.afficher('alert-sup-note');
      setTimeout(() => this.methodesGlobal.nonAfficher('alert-sup-note'), 2000);
    } else {
      this.methodesGlobal.afficher('alert-add-note');
      setTimeout(() => this.methodesGlobal.nonAfficher('alert-add-note'), 2000);
    }
    this.creerListeFonds();
    // @ts-ignore
    document.getElementById('idFond').value='';
    // @ts-ignore
    document.getElementById('titre').value='';
    // @ts-ignore
    document.getElementById('description').value='';
    this.isEditing = false;
  }


}
