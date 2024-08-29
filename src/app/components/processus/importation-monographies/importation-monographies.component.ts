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
import { OutilsService } from "../../../services/outils.service";
import {LogService} from "../../../services/log.service";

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

  addLog$: Observable<any[]> | undefined;

  addProcessus$: Observable<any[]> | undefined;
  //importer les fonctions global

  reponseUpdate = 0

  //les entêts du tableau
  displayedColumns = ['Nr','modeAchat','titre','ISBN','EISBN','auteur','editeur','edition','fournisseur','sujet','plateforme','publicationEnLigne','nbrUsagers','nbrExemplaire','DOI','type','responsabilite','typeAcquisition','prix','periodeBudgetaire','dateAcquisition','bibliotheque','fond','PO','note'];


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

  listeModeAchat: any = [];

  constructor(private router: Router,
              private translate: TranslateService,
              private csvService: ProcessusService,
              private monographieFormulaireService: MonographieFormulaireService,
              private outilsService: OutilsService,
              private logService: LogService) { }

  ngOnInit(): void {
    //ajout de niveau de securité
    if(!this.methodesGlobal.ifAdminFunction()){
      this.router.navigate(['/not-acces']);
    }
    this.methodesGlobal.creerTbModes(this.listeModeAchat, this.outilsService);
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
      'modeAchat', 'titre', 'ISBN', 'EISBN', 'auteur', 'editeur', 'edition',
      'fournisseur', 'sujet', 'plateforme', 'publicationEnLigne', 'nbrUsagers',
      'nbrExemplaire', 'DOI', 'type', 'responsabilite', 'typeAcquisition',
      'prix', 'periodeBudgetaire', 'dateAcquisition', 'bibliotheque', 'fond', 'PO', 'note'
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
        const ligneLog = {'type':'Mise à jour « Monographies »','ligne':`${i + 1}`,'contenu':`${csvRecordsArray[i]}`}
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


  async postArray(records: any[]) {
    if (records.length === 0) return;

    this.processousEnCours();
    this.dateStart = this.methodesGlobal.dateCreator();

    const delayBetweenPosts = 100; // Délai entre chaque poste en millisecondes
    const delayAfterLastPost = 1000; // Délai après le dernier poste en millisecondes

    for (let i = 0; i < records.length; i++) {
      const val = records[i];
      const postLigne: any = {
        idRevue: val.idRevue,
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
      };

      await this.post(postLigne);

      if (i < records.length - 1) {
        // Attendre le délai entre les posts, sauf pour le dernier
        await this.methodesGlobal.delay(delayBetweenPosts);
      } else {
        // Attendre le délai après le dernier post
        await this.methodesGlobal.delay(delayAfterLastPost);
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
    this.processus = {'titre':'Mise à jour « Monographies »','type':'monographie','admin':this.admin,'note':this.note,'dateStart':dateStart}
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
