import {Component, OnInit, ViewChild} from '@angular/core';
import { Observable, firstValueFrom } from "rxjs";
import {MatTableDataSource} from "@angular/material/table";
import {MatPaginator} from "@angular/material/paginator";
import {MatSort} from "@angular/material/sort";
import {MethodesGlobal} from "../../../lib/MethodesGlobal";
import {Router} from "@angular/router";
import {TranslateService} from "@ngx-translate/core";
import {tap, timeout} from "rxjs/operators";
import {ProcessusService} from "../../../services/processus.service";
import {MonographieFormulaireService} from "../../../services/monographie-formulaire.service";
import {LogService} from "../../../services/log.service";
import * as XLSX from 'xlsx';

const BATCH_TIMEOUT_MS = 120000;
const ADD_PROCESSUS_TIMEOUT_MS = 30000;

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
  excelReader: any;
  fileName: string = '';
  rejectedRecords: any[] = [];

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

  // Gère le chargement et la lecture d'un fichier Excel lors de l'importation
  uploadListener($event: any): void {
    let files = $event.srcElement.files;
      if (files[0].size > 10 * 1024 * 1024) {
        alert("Le fichier Excel est trop volumineux pour être traité. La limite maximale est 10Mo");
        this.fileReset();
        return;
      }
      let input = $event.target;
      let reader = new FileReader();
      reader.readAsBinaryString(input.files[0]);
      // Conserver le nom du fichier
      this.fileName = files[0].name;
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
      'nombrePretAutorises', 'nombrePretSimulAutorises', 'dateAcquisition', 'dateExpiration',
      'dateEpuisement', 'exemplairesActifs', 'statut', 'note'
    ];

    for (let i = 0; i < excelData.length; i++) {
      try {
        const currentRecord = excelData[i];
        const excelRecord: any = { nr: i + 1 };

        // Normaliser les clés de colonnes de l'enregistrement en supprimant les espaces
        const cleanedRecord: any = {};
        for (const key in currentRecord) {
          if (currentRecord.hasOwnProperty(key)) {
            const cleanedKey = key.trim().replace(/\s+/g, '');
            cleanedRecord[cleanedKey] = currentRecord[key];
          }
        }

        // Remplit le Excel Record en utilisant les colonnes définies
        for (const columnName of columnNames) {
          // Si la colonne est 'dateAcquisition', on vérifie et convertit en date si nécessaire
          switch (columnName) {
            case 'dateAcquisition':
            case 'dateExpiration':
            case 'dateEpuisement':
              // Conversion de la date si nécessaire
              excelRecord[columnName] = this.methodesGlobal.convertExcelDate(cleanedRecord[columnName]);
              break;
            case 'prix':
              // Conversion du point en virgule pour les valeurs numériques
              excelRecord[columnName] = this.methodesGlobal.convertPrixFormat(cleanedRecord[columnName]);
              break;

            default:
              // Gère les autres colonnes
              excelRecord[columnName] = this.methodesGlobal.returnCharIfNull(cleanedRecord[columnName]);
              break;
          }
        }

        excelArr.push(excelRecord);
      } catch (error) {
        const ligneLog = {
          'type': 'Mise à jour « Prêt Numérique »',
          'ligne': i+1,
          'titre': excelData[i]?.titre || '',
          'ISBN': excelData[i]?.ISBN || '',
          'EISBN': excelData[i]?.EISBN || '',
          'contenu': error.message || 'Erreur inconnue'
        };

        this.rejectedRecords.push(ligneLog);
      }
    }

    return excelArr;
  }


  // Réinitialise le lecteur de fichier et les enregistrements
  fileReset() {
    this.excelReader.nativeElement.value = "";
    this.records = [];
  }


  //inserer les données
  async postArray(records:any){
    if (!records || records.length === 0) return;

    this.processousEnCours();
    this.dateStart=this.methodesGlobal.dateCreator();

    const batchSize = 250;
    let processedRecords = 0;
    const totalRecords = records.length;

    for (let offset = 0; offset < totalRecords; offset += batchSize) {
      const batch = records.slice(offset, offset + batchSize);
      const payload = batch.map((val: any) => ({
        modeAchat: val.modeAchat,
        titre: val.titre,
        auteur: val.auteur,
        editeur: val.editeur,
        ISBN: val.ISBN,
        format: val.format,
        prix: val.prix,
        nombrePretAutorises: val.nombrePretAutorises,
        nombrePretSimulAutorises: val.nombrePretSimulAutorises,
        dateAcquisition: val.dateAcquisition,
        dateExpiration: val.dateExpiration,
        dateEpuisement: val.dateEpuisement,
        exemplairesActifs: val.exemplairesActifs,
        statut: val.statut,
        note: val.note
      }));

      try {
        const response = await this.post(payload);
        processedRecords += response?.processed ?? batch.length;

        if (response?.failed?.length) {
          for (const failure of response.failed) {
            this.rejectedRecords.push({
              'type': 'Mise à jour « Prêt Numérique »',
              'ligne': `${offset + failure.index + 1}`,
              'titre': failure.titre || batch[failure.index]?.titre || '',
              'ISBN': failure.ISBN || batch[failure.index]?.ISBN || '',
              'EISBN': batch[failure.index]?.EISBN || '',
              'contenu': failure.message || 'Erreur inconnue'
            });
          }
        }
      } catch (error: any) {
        const ligneLog = {
          'type': 'Mise à jour « Prêt Numérique »',
          'ligne': `${offset + 1}`,
          'titre': batch[0]?.titre || '',
          'ISBN': batch[0]?.ISBN || '',
          'EISBN': batch[0]?.EISBN || '',
          'contenu': error.message || 'Erreur inconnue'
        };

        this.rejectedRecords.push(ligneLog);
      }
    }

    console.log(`Total de lignes traitées : ${processedRecords} / ${totalRecords}`);
    this.addProcessus(this.dateStart);

    if (this.rejectedRecords.length > 0) {
      for (let i = 0; i < this.rejectedRecords.length; i++) {
        this.postLog(this.rejectedRecords[i]);
      }
    }
  }

  //fonction pour inserer
  async post(postLigne: any): Promise<any> {
    return await firstValueFrom(this.excelService.updateLotPrets(postLigne).pipe(timeout(BATCH_TIMEOUT_MS)));
  }

  // Enregistre un log de l'importation en cas d'erreur ou de besoin de traçabilité
  postLog(postLigne: any) {
    this.addLog$ = this.logService.postLog(postLigne);
    this.addLog$.subscribe(
      (response) => {
        console.log('Log enregistré avec succès', response);
      },
      (error) => {
        console.error('Erreur lors de l\'enregistrement du log', error);
      }
    );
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
    this.processus = {'titre':'Mise à jour « Prêts Numériques »','type':'pret','admin':this.admin,'note':this.note,'dateStart':dateStart,'fileName': this.fileName}
    this.excelService.addProcessus(this.processus)
      .pipe(timeout(ADD_PROCESSUS_TIMEOUT_MS))
      .subscribe({
        next: () => this.finImportation(),
        error: (error: any) => {
          console.error('Erreur ou délai dépassé lors de la finalisation du processus :', error);
          this.finImportation();
        }
      });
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
