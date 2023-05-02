import {Component, OnInit, ViewChild} from '@angular/core';
import {Observable} from "rxjs";
import {MatTableDataSource} from "@angular/material/table";
import {MatPaginator} from "@angular/material/paginator";
import {MatSort} from "@angular/material/sort";
import {MethodesGlobal} from "../../../lib/MethodesGlobal";
import {Router} from "@angular/router";
import {TranslateService} from "@ngx-translate/core";
import {tap} from "rxjs/operators";
import {ProcessusService} from "../../../services/processus.service";
import {MonographieFormulaireService} from "../../../services/monographie-formulaire.service";

@Component({
  selector: 'app-importation-monographies',
  templateUrl: './importation-monographies.component.html',
  styleUrls: ['./importation-monographies.component.css']
})
export class MiseMonographiesComponent implements OnInit {

  //Initialiser le tableau d'annee'
  arrayAnnee:any[]=[];
  title = 'Importation des periodiques';

  inUpdateMonographies$: Observable<any[]> | undefined;

  addProcessus$: Observable<any[]> | undefined;
  //importer les fonctions global

  reponseUpdate = 0

  //les entêts du tableau
  displayedColumns = ['Nr','ISBN','EISBN','titre','fournisseur','publicationEnPapier','publicationEnLigne','type','categorie','programme','secteur','fond','noteFond','prix','bibliotheque','periodeBudgetaire','selectionDate','auteur','editeur','edition','sujet','DOI','nbrUsagers','nbrExemplaire'];


  // @ts-ignore
  dataSource: MatTableDataSource<any>;
  @ViewChild(MatPaginator) paginator:  any;

  @ViewChild(MatSort)  matSort : MatSort | any;

  methodesGlobal: MethodesGlobal = new MethodesGlobal();

  records: any[] = [];

  separator = ';';

  admin = '';

  note = '';

  processus:any = {};

  dateStart:string='';

  fournisseur='';
  titreFournisseur='';

  @ViewChild('InCites') InCites: any;
  csvReader: any;

  listeFournissuers: any = [];

  constructor(private router: Router,
              private translate: TranslateService,
              private csvService: ProcessusService,
              private monographieFormulaireService: MonographieFormulaireService) { }

  ngOnInit(): void {
    //info fournisseurs
    this.methodesGlobal.creerTableauFournisseurs(this.listeFournissuers,this.monographieFormulaireService);
  }

  uploadListener($event: any): void {
    let text = [];
    // @ts-ignore
    this.fournisseur=document.getElementById('fournisseur').value;
    // @ts-ignore
    for(let i in this.listeFournissuers ){
      //console.log(i);
      if(this.listeFournissuers[i].id==this.fournisseur){
        this.titreFournisseur=this.listeFournissuers[i].nom;
      }
    }

    let files = $event.srcElement.files;
    if (this.isValidCSVFile(files[0])) {
      let input = $event.target;
      let reader = new FileReader();
      reader.readAsText(input.files[0]);
      reader.onload = async () => {
        let csvData = await reader.result;

        let csvRecordsArray = (<string>csvData).split(/\r\n|\n/);

        if(csvRecordsArray[0].search(',')!=-1){
          this.separator =','
        }
        //console.log(csvRecordsArray[0].search(';'));
        let headersRow = this.getHeaderArray(csvRecordsArray, this.separator);

        // @ts-ignore
        this.records = await this.getDataRecordsArrayFromCSVFile(csvRecordsArray, headersRow, this.separator)
        this.dataSource = new MatTableDataSource( this.records);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.matSort;
        this.methodesGlobal.afficher('contenu-resultat')
        this.methodesGlobal.afficher('addCsv')
      };

      reader.onerror = function () {
        console.log('error is occured while reading file!');
      };
    } else {
      alert("Please import valid .csv file.");
      this.fileReset();
    }
  }


  async getDataRecordsArrayFromCSVFile(csvRecordsArray: any, headersRow: any, separator:string) {
    let csvArr: any[] = [];
    // @ts-ignore
    let csvRecord: any = []; let curruntRecord;
    let colISBN=-1,colEISBN=-1,coltitre=-1
        ,colfournisseur=-1,colpublicationEnPapier=-1,colpublicationEnLigne=-1,coltype=-1,colcategorie=-1,colprogramme=-1,colsecteur=-1,colfond=-1
        ,colnoteFond=-1,colprix=-1,colbibliotheque=-1,colperiodeBudgetaire=-1,colselectionDate=-1,colauteur=-1,colediteur=-1,coledition=-1
        ,colsujet=-1,colDOI=-1,colnbrUsagers=-1,colnbrExemplaire=-1;
    //prendre le numero des colons selon le nom d'entete
    for(let i=0;i<headersRow.length;i++){
      switch (headersRow[i].trim()){
        case 'ISBN':
          colISBN=i
          break;
        case 'EISBN':
          colEISBN=i
          break;
        case 'titre':
          coltitre=i
          break;
        case 'fournisseur':
          colfournisseur=i
          break;
        case 'publicationEnPapier':
          colpublicationEnPapier=i
          break;
        case 'publicationEnLigne':
          colpublicationEnLigne=i
          break;
        case 'type':
          coltype=i
          break;
        case 'categorie':
          colcategorie=i
          break;
        case 'programme':
          colprogramme=i
          break;
        case 'secteur':
          colsecteur=i
          break;
        case 'fond':
          colfond=i
          break;
        case 'noteFond':
          colnoteFond=i
          break;
        case 'prix':
          colprix=i
          break;
        case 'bibliotheque':
          colbibliotheque=i
          break;
        case 'periodeBudgetaire':
          colperiodeBudgetaire=i
          break;
        case 'selectionDate':
          colselectionDate=i
          break;
        case 'auteur':
          colauteur=i
          break;
        case 'editeur':
          colediteur=i
          break;
        case 'edition':
          coledition=i
          break;
        case 'sujet':
          colsujet=i
          break;
        case 'DOI':
          colDOI=i
          break;
        case 'nbrUsagers':
          colnbrUsagers=i
          break;
        case 'nbrExemplaire':
          colnbrExemplaire=i
          break;
      }
    }

    for (let i = 1; i < csvRecordsArray.length-1; i++) {
        curruntRecord = (<string>csvRecordsArray[i]).split(separator);
          csvRecord = {
            nr:i,
            ISBN: this.methodesGlobal.returnCharIfNull(curruntRecord[colISBN]),
            EISBN: this.methodesGlobal.returnCharIfNull(curruntRecord[colEISBN]),
            titre: this.methodesGlobal.returnCharIfNull(curruntRecord[coltitre]),
            fournisseur: this.fournisseur,
            publicationEnPapier: this.methodesGlobal.returnCharIfNull(curruntRecord[colpublicationEnPapier]),
            publicationEnLigne: this.methodesGlobal.returnCharIfNull(curruntRecord[colpublicationEnLigne]),
            type: this.methodesGlobal.returnCharIfNull(curruntRecord[coltype]),
            categorie: this.methodesGlobal.returnCharIfNull(curruntRecord[colcategorie]),
            programme: this.methodesGlobal.returnCharIfNull(curruntRecord[colprogramme]),
            secteur:this.methodesGlobal.returnCharIfNull(curruntRecord[colsecteur]),
            fond:this.methodesGlobal.returnCharIfNull(curruntRecord[colfond]),
            noteFond:this.methodesGlobal.returnCharIfNull(curruntRecord[colnoteFond]),
            prix:this.methodesGlobal.returnCharIfNull(curruntRecord[colprix]),
            bibliotheque:this.methodesGlobal.returnCharIfNull(curruntRecord[colbibliotheque]),
            periodeBudgetaire:this.methodesGlobal.returnCharIfNull(curruntRecord[colperiodeBudgetaire]),
            selectionDate:this.methodesGlobal.returnCharIfNull(curruntRecord[colselectionDate]),
            auteur:this.methodesGlobal.returnCharIfNull(curruntRecord[colauteur]),
            editeur:this.methodesGlobal.returnCharIfNull(curruntRecord[colediteur]),
            edition:this.methodesGlobal.returnCharIfNull(curruntRecord[coledition]),
            sujet:this.methodesGlobal.returnCharIfNull(curruntRecord[colsujet]),
            DOI:this.methodesGlobal.returnCharIfNull(curruntRecord[colDOI]),
            nbrUsagers:this.methodesGlobal.returnCharIfNull(curruntRecord[colnbrUsagers]),
            nbrExemplaire:this.methodesGlobal.returnCharIfNull(curruntRecord[colnbrExemplaire])
        }
          csvArr.push(csvRecord);

    }
     //console.log(csvArr)
    return csvArr;
  }

  isValidCSVFile(file: any) {
    return file.name.endsWith(".csv");
  }

  getHeaderArray(csvRecordsArr: any, separator:string) {
    let headers = (<string>csvRecordsArr[0]).split(separator);
    let headerArray = [];
    for (let j = 0; j < headers.length; j++) {
      headerArray.push(headers[j]);
    }
    return headerArray;
  }

  fileReset() {
    this.csvReader.nativeElement.value = "";
    this.records = [];
  }


  //inserer les données
  async postArray(records:any){
    //console.log(records)
    this.processousEnCours();
    if (records.length == 0) return;
    let i =0;
    this.dateStart=this.methodesGlobal.dateCreator();
    let postLigne : any = {}
    for (let val of records) {
        i++;
          postLigne.idRevue=val.idRevue;
          postLigne.ISBN=val.ISBN;
          postLigne.EISBN=val.EISBN;
          postLigne.titre=val.titre;
          postLigne.fournisseur=val.fournisseur;
          postLigne.publicationEnPapier=val.publicationEnPapier;
          postLigne.publicationEnLigne=val.publicationEnLigne;
          postLigne.type=val.type;
          postLigne.categorie=val.categorie;
          postLigne.programme=val.programme;
          postLigne.secteur=val.secteur;
          postLigne.fond=val.fond;
          postLigne.noteFond=val.noteFond;
          postLigne.prix=val.prix;
          postLigne.bibliotheque=val.bibliotheque;
          postLigne.periodeBudgetaire=val.periodeBudgetaire;
          postLigne.selectionDate=val.selectionDate;
          postLigne.auteur=val.auteur;
          postLigne.editeur=val.editeur;
          postLigne.edition=val.edition;
          postLigne.sujet=val.sujet;
          postLigne.DOI=val.DOI;
          postLigne.nbrUsagers=val.nbrUsagers;
          postLigne.nbrExemplaire=val.nbrExemplaire;
          this.post(postLigne);

          await this.methodesGlobal.delay(100);

          if(i==records.length){
            await this.methodesGlobal.delay(1000);
            //console.log('fin processus');
            this.addProcessus(this.dateStart);
          }
    }
  }
  //fonction pour inserer
  post( postLigne : any) {

    this.inUpdateMonographies$ = this.csvService
      .updateLotMonographies(postLigne)
      //.toPromise(tap(() => (this.finImportation())));
  }
  addProcessus(dateStart:string){
    // creer la date du début

    if(sessionStorage.getItem('prenomAdmin')){
      // @ts-ignore
      this.admin = sessionStorage.getItem('prenomAdmin')+' '+sessionStorage.getItem('nomAdmin');
    }
    // @ts-ignore
    if(document.getElementById('note').value!=''){
      // @ts-ignore
      this.note=document.getElementById('note').value.toString();
    }
    this.processus = {'titre':'Mise à jour « Monografies »','type':'monographie','admin':this.admin,'note':this.note,'dateStart':dateStart}
    this.addProcessus$ = this.csvService
      .addProcessus(this.processus)
      .pipe(tap(() => (this.finImportation())));
  }

//cacher l'animation pour la mise a jour des données
  finImportation(){
    this.methodesGlobal.nonAfficher('load-import');
    document.getElementsByTagName("body")[0].style.setProperty('pointer-events','auto');
    this.router.navigate(['/processus/add']);


  }
  processousEnCours(){
    this.methodesGlobal.nonAfficher('contenu-form');
    this.methodesGlobal.nonAfficher('contenu-resultat');
    this.methodesGlobal.afficher('load-import');
    //desactiver les actions durant le processous
    document.getElementsByTagName("body")[0].style.setProperty('pointer-events','none');
  }
}
