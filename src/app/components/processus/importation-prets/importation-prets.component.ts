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
import * as XLSX from 'xlsx';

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

  //les entêts du tableau
  displayedColumns = ['Nr','modeAchat','titre','auteur','editeur','ISBN','format','prix','nombrePretAutorises','nombrePretSimulAutorises','dateAcquisition','dateExpiration','dateEpuisement','exemplairesActifs','statut','note'];


  // @ts-ignore
  dataSource: MatTableDataSource<any>;
  @ViewChild(MatPaginator) paginator:  any;

  @ViewChild(MatSort)  matSort : MatSort | any;

  methodesGlobal: MethodesGlobal = new MethodesGlobal();

  records: any[] = [];
  admin = '';
  note = '';
  processus:any = {};
  dateStart:string='';
  @ViewChild('Processus') any: any;
  csvReader: any;

  constructor(private router: Router,
              private translate: TranslateService,
              private excelService: ProcessusService,
              private monographieFormulaireService: MonographieFormulaireService,
              private logService: LogService) { }

  ngOnInit(): void {
    if(!this.methodesGlobal.ifAdminFunction()){
      this.router.navigate(['/not-acces']);
    }
  }

  uploadListener($event: any): void {
    let files = $event.srcElement.files;
    if (files[0].size > 20 * 1024 * 1024) {
      alert("Le fichier CSV est trop volumineux pour être traité. La limite maximale est 20Mo");
      this.fileReset();
      return;
    }
    let input = $event.target;
    let reader = new FileReader();
    reader.readAsBinaryString(input.files[0]);
    reader.onload = async () => {
      let binaryData = reader.result;
      let workbook = XLSX.read(binaryData, { type: 'binary' });

      // Lire la première feuille de calcul
      let sheetName = workbook.SheetNames[0];
      let worksheet = workbook.Sheets[sheetName];

      // Convertir la feuille de calcul en format JSON
      let excelData = XLSX.utils.sheet_to_json(worksheet);

      // Transformer les données Excel en enregistrements pour le tableau
      this.records = await this.transformExcelData(excelData);
      this.dataSource = new MatTableDataSource(this.records);
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.matSort;
      this.methodesGlobal.afficher('contenu-resultat');
      this.methodesGlobal.afficher('addExcel');
    };

    reader.onerror = function () {
      console.log('Erreur lors de la lecture du fichier Excel!');
    };
  }

  async transformExcelData(excelData: any) {
    const excelArr: any[] = [];
    const columnNames: string[] = [
      'modeAchat', 'titre', 'auteur', 'editeur', 'ISBN', 'format', 'prix',
      'nombrePretAutorises','nombrePretSimulAutorises','dateAcquisition','dateExpiration','dateEpuisement','exemplairesActifs', 'statut', 'note'
    ];

    for (let i = 0; i < excelData.length; i++) {
      try {
        const currentRecord = excelData[i];
        const excelRecord: any = { nr: i + 1 };

        // Remplit le Excel Record en utilisant les colonnes définies
        for (const columnName of columnNames) {
          excelRecord[columnName] = this.methodesGlobal.returnCharIfNull(currentRecord[columnName]);
        }

        excelArr.push(excelRecord);
      } catch (error) {
        const ligneLog = { 'type': 'Mise à jour « Monographies »', 'ligne': `${i + 1}`, 'contenu': `${JSON.stringify(excelData[i])}` }
        this.postLog(ligneLog);
      }
    }

    return excelArr;
  }

  fileReset() {
    this.csvReader.nativeElement.value = "";
    this.records = [];
  }


  //inserer les données
  async postArray(records:any){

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
    this.inUpdatePrets$ = this.excelService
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
    this.addProcessus$ = this.excelService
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
