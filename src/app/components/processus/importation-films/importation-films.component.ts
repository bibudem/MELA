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
  selector: 'app-importation-films',
  templateUrl: './importation-films.component.html',
  styleUrls: ['./importation-films.component.css']
})
export class MiseFilmsComponent implements OnInit {

  //Initialiser le tableau d'annee'
  arrayAnnee:any[]=[];
  title = 'Importation des periodiques';

  inUpdateFilms$: Observable<any[]> | undefined;

  addProcessus$: Observable<any[]> | undefined;
  //importer les fonctions global

  reponseUpdate = 0

  //les entêts du tableau
  displayedColumns = ['Nr','kanopyID','titre','fournisseur','programme','debutLicence','finLicence','annee','realisateur','production','sujet','langue'];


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

  @ViewChild('Processus') any: any;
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
    let colkanopyID=-1,coltitre=-1,colfournisseur=-1
        ,coldebutLicence=-1,colfinLicence=-1,colannee=-1,colrealisateur=-1,colproduction=-1,colsujet=-1,colprogramme=-1,collangue=-1;
    //prendre le numero des colons selon le nom d'entete
    for(let i=0;i<headersRow.length;i++){
      switch (headersRow[i].trim()){
        case 'kanopyID':
          colkanopyID=i
          break;
        case 'titre':
          coltitre=i
          break;
        case 'fournisseur':
          colfournisseur=i
          break;
        case 'debutLicence':
          coldebutLicence=i
          break;
        case 'finLicence':
          colfinLicence=i
          break;
        case 'annee':
          colannee=i
          break;
        case 'realisateur':
          colrealisateur=i
          break;
        case 'production':
          colproduction=i
          break;
        case 'sujet':
          colsujet=i
          break;
        case 'programme':
          colprogramme=i
          break;
        case 'langue':
          collangue=i
          break;
      }
    }

    for (let i = 1; i < csvRecordsArray.length-1; i++) {
        curruntRecord = (<string>csvRecordsArray[i]).split(separator);
          csvRecord = {
            nr:i,
            kanopyID: this.methodesGlobal.returnCharIfNull(curruntRecord[colkanopyID]),
            titre: this.methodesGlobal.returnCharIfNull(curruntRecord[coltitre]),
            fournisseur: this.fournisseur,
            debutLicence: this.methodesGlobal.returnCharIfNull(curruntRecord[coldebutLicence]),
            finLicence: this.methodesGlobal.returnCharIfNull(curruntRecord[colfinLicence]),
            annee: this.methodesGlobal.returnCharIfNull(curruntRecord[colannee]),
            realisateur: this.methodesGlobal.returnCharIfNull(curruntRecord[colrealisateur]),
            production: this.methodesGlobal.returnCharIfNull(curruntRecord[colproduction]),
            sujet:this.methodesGlobal.returnCharIfNull(curruntRecord[colsujet]),
            programme:this.methodesGlobal.returnCharIfNull(curruntRecord[colprogramme]),
            langue:this.methodesGlobal.returnCharIfNull(curruntRecord[collangue])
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
          postLigne.kanopyID=val.kanopyID;
          postLigne.titre=val.titre;
          postLigne.fournisseur=val.fournisseur;
          postLigne.debutLicence=val.debutLicence;
          postLigne.finLicence=val.finLicence;
          postLigne.annee=val.annee;
          postLigne.realisateur=val.realisateur;
          postLigne.production=val.production;
          postLigne.sujet=val.sujet;
          postLigne.programme=val.programme;
          postLigne.langue=val.langue;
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
    this.inUpdateFilms$ = this.csvService
      .updateLotFilms(postLigne)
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
    this.processus = {'titre':'Mise à jour « Films »','type':'film','admin':this.admin,'note':this.note,'dateStart':dateStart}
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
