import { Component, OnInit, ViewChild } from '@angular/core';
import { Observable } from "rxjs";
import { MatTableDataSource } from "@angular/material/table";
import { MatPaginator } from "@angular/material/paginator";
import { MatSort } from "@angular/material/sort";
import { MethodesGlobal } from "../../../lib/MethodesGlobal";
import { Router } from "@angular/router";
import { TranslateService } from "@ngx-translate/core";
import { tap, timeout } from "rxjs/operators";
import { ProcessusService } from "../../../services/processus.service";
import { MonographieFormulaireService } from "../../../services/monographie-formulaire.service";
import { OutilsService } from "../../../services/outils.service";
import { LogService } from "../../../services/log.service";
import * as XLSX from 'xlsx';
import { firstValueFrom } from 'rxjs';

const BATCH_TIMEOUT_MS = 120000;
const ADD_PROCESSUS_TIMEOUT_MS = 30000;

@Component({
  selector: 'app-importation-monographies',
  templateUrl: './importation-monographies.component.html',
  styleUrls: ['./importation-monographies.component.css']
})
export class MiseMonographiesComponent implements OnInit {

  arrayAnnee: any[] = [];
  title = 'Importation des monographies';

  inUpdateMonographies$: Observable<any[]> | undefined;
  addLog$: Observable<any[]> | undefined;
  addProcessus$: Observable<any[]> | undefined;

  displayedColumns = ['Nr', 'modeAchat', 'titre', 'ISBN', 'EISBN', 'auteur', 'editeur', 'edition', 'fournisseur', 'sujet', 'plateforme', 'publicationEnLigne', 'nbrUsagers', 'nbrExemplaire', 'DOI', 'type', 'responsabilite', 'typeAcquisition', 'prix', 'periodeBudgetaire', 'dateAcquisition', 'bibliotheque', 'fond', 'PO', 'note'];

  // @ts-ignore
  dataSource: MatTableDataSource<any>;
  @ViewChild(MatPaginator) paginator: any;
  @ViewChild(MatSort) matSort: MatSort | any;

  methodesGlobal: MethodesGlobal = new MethodesGlobal();
  records: any[] = [];

  admin = '';
  note = '';
  processus: any = {};
  dateStart: string = '';
  rejectedRecords: any[] = [];

  @ViewChild('Processus') any: any;
  excelReader: any;
  fileName: string = '';

  constructor(private router: Router,
              private translate: TranslateService,
              private excelService: ProcessusService,
              private monographieFormulaireService: MonographieFormulaireService,
              private outilsService: OutilsService,
              private logService: LogService) { }

  ngOnInit(): void {
    if (!this.methodesGlobal.ifAdminFunction()) {
      this.router.navigate(['/not-acces']);
    }
  }

  uploadListener($event: any): void {
    let text = [];
    let files = $event.srcElement.files;
    if (files[0].size > 10 * 1024 * 1024) {
      alert("Le fichier CSV est trop volumineux pour être traité. La limite maximale est 10Mo");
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
      'modeAchat', 'titre', 'ISBN', 'EISBN', 'auteur', 'editeur', 'edition',
      'fournisseur', 'sujet', 'plateforme', 'publicationEnLigne', 'nbrUsagers',
      'nbrExemplaire', 'DOI', 'type', 'responsabilite', 'typeAcquisition',
      'prix', 'periodeBudgetaire', 'dateAcquisition', 'bibliotheque', 'fond', 'PO', 'note'
    ];

    for (let i = 0; i < excelData.length; i++) {
      try {
        const currentRecord = excelData[i];
        const excelRecord: any = { nr: i + 1 };

        // Normaliser les clés de colonnes de l'enregistrement en supprimant les espaces
        const cleanedRecord: any = {};
        for (const key in currentRecord) {
          if (currentRecord.hasOwnProperty(key)) {
            const cleanedKey = key.trim().replace(/\s+/g, '').toString();
            cleanedRecord[cleanedKey] = currentRecord[key];
          }
        }

        // Remplit le Excel Record en utilisant les colonnes définies
        for (const columnName of columnNames) {
          // Si la colonne est 'dateAcquisition', on vérifie et convertit en date si nécessaire
          switch (columnName) {
            case 'dateAcquisition':
              // Conversion de la date si nécessaire
              excelRecord[columnName] = this.methodesGlobal.convertExcelDate(cleanedRecord[columnName]);
              break;
            case 'publicationEnLigne':
              // Conversion du point en virgule pour les valeurs numériques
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
          'type': 'Mise à jour « Monographies »',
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

  // Envoie un tableau d'enregistrements au service de mise à jour
  async postArray(records: any[]) {
    if (!records || records.length === 0) return;

    this.processousEnCours();
    this.dateStart = this.methodesGlobal.dateCreator();

    const batchSize = 250;
    let processedRecords = 0;
    const totalRecords = records.length;

    for (let offset = 0; offset < totalRecords; offset += batchSize) {
      const batch = records.slice(offset, offset + batchSize);
      const payload = batch.map((val: any) => ({
        modeAchat: val.modeAchat,
        titre: val.titre,
        ISBN: val.ISBN,
        EISBN: val.EISBN,
        auteur: val.auteur,
        editeur: val.editeur,
        edition: val.edition,
        fournisseur: val.fournisseur,
        sujet: val.sujet,
        plateforme: val.plateforme,
        publicationEnLigne: val.publicationEnLigne,
        nbrExemplaire: val.nbrExemplaire,
        nbrUsagers: val.nbrUsagers,
        DOI: val.DOI,
        type: val.type,
        responsabilite: val.responsabilite,
        typeAcquisition: val.typeAcquisition,
        prix: val.prix,
        periodeBudgetaire: val.periodeBudgetaire,
        dateAcquisition: val.dateAcquisition,
        bibliotheque: val.bibliotheque,
        fond: val.fond,
        PO: val.PO,
        note: val.note,
      }));

      try {
        const response = await this.post(payload);
        processedRecords += response?.processed ?? batch.length;

        if (response?.failed?.length) {
          for (const failure of response.failed) {
            this.rejectedRecords.push({
              'type': 'Mise à jour « Monographies »',
              'ligne': offset + failure.index + 1,
              'titre': failure.titre || batch[failure.index]?.titre || '',
              'ISBN': failure.ISBN || batch[failure.index]?.ISBN || '',
              'EISBN': failure.EISBN || batch[failure.index]?.EISBN || '',
              'contenu': failure.message || 'Erreur inconnue'
            });
          }
        }
      } catch (error: any) {
        const ligneLog = {
          'type': 'Mise à jour « Monographies »',
          'ligne': offset + 1,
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
      console.error('Lignes rejetées :', this.rejectedRecords);
      for (let i = 0; i < this.rejectedRecords.length; i++) {
        this.postLog(this.rejectedRecords[i]);
      }
    }
  }

  // Envoie chaque ligne d'enregistrement au service de mise à jour
  async post(postLigne: any): Promise<any> {
    return await firstValueFrom(this.excelService.updateLotMonographies(postLigne).pipe(timeout(BATCH_TIMEOUT_MS)));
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

  // Ajoute un processus de mise à jour au système pour suivi
  addProcessus(dateStart: string) {
    if (sessionStorage.getItem('prenomAdmin')) {
      this.admin = sessionStorage.getItem('prenomAdmin') + ' ' + sessionStorage.getItem('nomAdmin');
    }
    const noteElement = document.getElementById('note') as HTMLInputElement;
    if (noteElement?.value !== '') {
      this.note = noteElement.value.toString();
    }
    this.processus = {'titre':'Mise à jour « Monographies »','type':'monographie','admin':this.admin,'note':this.note,'dateStart':dateStart,'fileName': this.fileName}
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

  // Termine l'importation et redirige vers une nouvelle page
  finImportation() {
    this.methodesGlobal.nonAfficher('load-import');
    document.getElementsByTagName("body")[0].style.setProperty('pointer-events', 'auto');
    this.router.navigate(['/processus/add']);
  }

  // Affiche l'état de chargement pendant le processus
  processousEnCours() {
    this.methodesGlobal.nonAfficher('contenu-form');
    this.methodesGlobal.nonAfficher('contenu-resultat');
    this.methodesGlobal.afficher('load-import');
    document.getElementsByTagName("body")[0].style.setProperty('pointer-events', 'none');
  }
}
