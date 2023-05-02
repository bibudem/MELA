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
  selector: 'app-importation-prets',
  templateUrl: './importation-prets.component.html',
  styleUrls: ['./importation-prets.component.css']
})
export class MisePretsComponent implements OnInit {

  //Initialiser le tableau d'annee'
  arrayAnnee:any[]=[];
  title = 'Importation des periodiques';

  inUpdatePrets$: Observable<any[]> | undefined;

  addProcessus$: Observable<any[]> | undefined;
  //importer les fonctions global

  reponseUpdate = 0

  //les entêts du tableau
  displayedColumns = ['Nr','titre','dateAcquisition','fournisseur','auteur','editeur','format','prix','exemplairesActifs','reservation','prets','nombrePretAutorises','nombrePretSimulAutorises','dateExpiration','dateEpuisement'];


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
    let coltitre=-1,colfournisseur=-1,coldateAcquisition=-1,colauteur=-1,
        colediteur=-1,colformat=-1,colprix=-1,colexemplairesActifs=-1,
        colreservation=-1,colprets=-1,colnombrePretAutorises=-1,colnombrePretSimulAutorises=-1,
        coldateExpiration=-1,coldateEpuisement=-1;
    //prendre le numero des colons selon le nom d'entete
    for(let i=0;i<headersRow.length;i++){
      switch (headersRow[i].trim()){
        case 'titre':
          coltitre=i
          break;
        case 'fournisseur':
          colfournisseur=i
          break;
        case 'dateAcquisition':
          coldateAcquisition=i
          break;
        case 'auteur':
          colauteur=i
          break;
        case 'editeur':
          colediteur=i
          break;
        case 'format':
          colformat=i
          break;
        case 'prix':
          colprix=i
          break;
        case 'exemplairesActifs':
          colexemplairesActifs=i
          break;
        case 'reservation':
          colreservation=i
          break;
        case 'prets':
          colprets=i
          break;
        case 'nombrePretAutorises':
          colnombrePretAutorises=i
          break;
        case 'nombrePretSimulAutorises':
          colnombrePretSimulAutorises=i
          break;
        case 'dateExpiration':
          coldateExpiration=i
          break;
        case 'dateEpuisement':
          coldateEpuisement=i
          break;
      }
    }

    for (let i = 1; i < csvRecordsArray.length-1; i++) {
        curruntRecord = (<string>csvRecordsArray[i]).split(separator);
          csvRecord = {
            nr:i,
            titre: this.methodesGlobal.returnCharIfNull(curruntRecord[coltitre]),
            fournisseur: this.fournisseur,
            dateAcquisition: this.methodesGlobal.returnCharIfNull(curruntRecord[coldateAcquisition]),
            auteur: this.methodesGlobal.returnCharIfNull(curruntRecord[colauteur]),
            editeur: this.methodesGlobal.returnCharIfNull(curruntRecord[colediteur]),
            format: this.methodesGlobal.returnCharIfNull(curruntRecord[colformat]),
            prix: this.methodesGlobal.returnCharIfNull(curruntRecord[colprix]),
            exemplairesActifs:this.methodesGlobal.returnCharIfNull(curruntRecord[colexemplairesActifs]),
            reservation:this.methodesGlobal.returnCharIfNull(curruntRecord[colreservation]),
            prets:this.methodesGlobal.returnCharIfNull(curruntRecord[colprets]),
            nombrePretAutorises:this.methodesGlobal.returnCharIfNull(curruntRecord[colnombrePretAutorises]),
            nombrePretSimulAutorises:this.methodesGlobal.returnCharIfNull(curruntRecord[colnombrePretSimulAutorises]),
            dateExpiration:this.methodesGlobal.returnCharIfNull(curruntRecord[coldateExpiration]),
            dateEpuisement:this.methodesGlobal.returnCharIfNull(curruntRecord[coldateEpuisement])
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
          postLigne.titre=val.titre;
          postLigne.fournisseur=val.fournisseur;
          postLigne.dateAcquisition=val.dateAcquisition;
          postLigne.auteur=val.auteur;
          postLigne.editeur=val.editeur;
          postLigne.format=val.format;
          postLigne.prix=val.prix;
          postLigne.exemplairesActifs=val.exemplairesActifs;
          postLigne.reservation=val.reservation;
          postLigne.prets=val.prets;
          postLigne.nombrePretAutorises=val.nombrePretAutorises;
          postLigne.nombrePretSimulAutorises=val.nombrePretSimulAutorises;
          postLigne.dateExpiration=val.dateExpiration;
          postLigne.dateEpuisement=val.dateEpuisement;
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
    this.inUpdatePrets$ = this.csvService
      .updateLotPrets(postLigne)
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
    this.processus = {'titre':'Mise à jour « Prêts Numériques »','type':'pret','admin':this.admin,'note':this.note,'dateStart':dateStart}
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
