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
import {LogService} from "../../../services/log.service";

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

  addLog$: Observable<any[]> | undefined;

  addProcessus$: Observable<any[]> | undefined;
  //importer les fonctions global

  reponseUpdate = 0

  //les entêts du tableau
  displayedColumns = ['Nr','modeAchat','titre','auteur','editeur','ISBN','format','prix','nombrePretAutorises','nombrePretSimulAutorises','dateAcquisition','dateExpiration','dateEpuisement','exemplairesActifs','statut','note'];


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
  @ViewChild('Processus') any: any;
  csvReader: any;


  constructor(private router: Router,
              private translate: TranslateService,
              private csvService: ProcessusService,
              private monographieFormulaireService: MonographieFormulaireService,
              private logService: LogService) { }

  ngOnInit(): void {
    //ajout de niveau de securité
    if(!this.methodesGlobal.ifAdminFunction()){
      this.router.navigate(['/not-acces']);
    }
  }

  uploadListener($event: any): void {
    let text = [];
    let files = $event.srcElement.files;
    if (this.isValidCSVFile(files[0])) {
      // Ajoute la condition pour vérifier la taille du fichier
      if (files[0].size > 10 * 1024 * 1024) { // Limite de 10 Mo
        alert("Le fichier CSV est trop volumineux pour être traité. La limite maximale est 10Mo");
        this.fileReset();
        return;
      }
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

  async getDataRecordsArrayFromCSVFile(csvRecordsArray: any, headersRow: any, separator: string) {
    const csvArr: any[] = [];

    const columnMapping: { [key: string]: number } = {};
    const columnNames: string[] = [
      'modeAchat', 'titre', 'auteur', 'editeur', 'ISBN', 'format', 'prix',
      'nombrePretAutorises','nombrePretSimulAutorises','dateAcquisition','dateExpiration','dateEpuisement','exemplairesActifs', 'statut', 'note'
    ];

    // Mappe les colonnes aux indices
    headersRow.forEach((header: string, index: number) => {
      const normalizedHeader = header.trim();
      if (columnNames.includes(normalizedHeader)) {
        columnMapping[normalizedHeader] = index;
      }
    });

    for (let i = 1; i < csvRecordsArray.length - 1; i++) {
      try {
        const currentRecord = (<string>csvRecordsArray[i]).split(separator);
        const csvRecord: any = { nr: i };

        // Remplit le CSV Record en utilisant la map de colonnes
        for (const columnName of columnNames) {
          const columnIndex = columnMapping[columnName];
          csvRecord[columnName] = this.methodesGlobal.returnCharIfNull(currentRecord[columnIndex]);
        }

        csvArr.push(csvRecord);
      } catch (error) {
        const ligneLog = {'type':'Mise à jour « Prêts Numériques »','ligne':`${i + 1}`,'contenu':`${csvRecordsArray[i]}`}
        this.postLog(ligneLog);
        console.error(`Erreur à la ligne ${i + 1}: ${error.message}`);
        console.error(`Contenu de la ligne: ${csvRecordsArray[i]}`);

      }
    }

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
          postLigne.modeAchat=val.modeAchat;
          postLigne.titre=val.titre;
          postLigne.auteur=val.auteur;
          postLigne.editeur=val.editeur;
          postLigne.ISBN=val.ISBN;
          postLigne.format=val.format;
          postLigne.prix=val.prix;
          postLigne.nombrePretAutorises=val.nombrePretAutorises;
          postLigne.nombrePretSimulAutorises=val.nombrePretSimulAutorises;
          postLigne.dateAcquisition=val.dateAcquisition;
          postLigne.dateExpiration=val.dateExpiration;
          postLigne.dateEpuisement=val.dateEpuisement;
          postLigne.exemplairesActifs=val.exemplairesActifs;
          postLigne.statut=val.statut;
          postLigne.note=val.note;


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

  //fonction pour inserer
  postLog( postLigne : any) {
    this.addLog$ = this.logService
      .postLog(postLigne);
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
