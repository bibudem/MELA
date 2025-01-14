import {Component, OnInit, ViewChild} from '@angular/core';
import {Observable} from "rxjs";
import {MatTableDataSource} from "@angular/material/table";
import {MatPaginator} from "@angular/material/paginator";
import {MethodesGlobal} from "../../lib/MethodesGlobal";
import {tap} from "rxjs/operators";
import {TranslateService} from "@ngx-translate/core";
import {MatSort} from "@angular/material/sort";
import * as XLSX from "xlsx";
import {LogService} from "../../services/log.service";

@Component({
  selector: 'app-logs',
  templateUrl: './logs.component.html',
  styleUrls: ['./logs.component.css']
})
export class LogsComponent implements OnInit {

  logs$: Observable<any[]> | undefined;

  codes:any=[]

  //les entêts du tableau
  displayedColumns = ['numero','type','ligne','titre','ISBN','EISBN','contenu','dateA','supprimer'];
  listeLogs: any = [];
  // @ts-ignore
  dataSource: MatTableDataSource<listePlateformes>;

  /*name of the excel-file which will be downloaded. */
  fileName= 'rapport-logs.xlsx';

  @ViewChild(MatPaginator) paginator:  any;

  @ViewChild(MatSort)  matSort : MatSort | any;

  //importer les fonctions global
  methodesGlobal: MethodesGlobal = new MethodesGlobal()
  constructor(private logsService: LogService,
              private translate:TranslateService) { }

  //appliquer filtre
  applyFilter(filterValue: string) {
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // Datasource defaults to lowercase matches
    // @ts-ignore
    this.dataSource.filter = filterValue;
  }

  ngOnInit(): void {
    this.getAllLogs()

    this.translate.get('codes').subscribe((res: any) => {
      let result = Object.entries(res);
     // console.log(typeof(result))
     for(let [key,val] of result){

       this.codes.push(val)
     }
    });
  }

  async getAllLogs(): Promise<void> {
    try {
      // Réinitialisation de la liste des logs
      this.listeLogs = [];

      // Récupération des logs depuis le service
      const logs = await this.logsService.allLogs().toPromise();

      // Vérification si les logs existent
      if (logs && logs.length > 0) {
        this.listeLogs = logs.map((log, index) => ({
          numero: index + 1,
          idLog: log.idLog,
          type: log.type,
          ligne: log.ligne,
          titre: log.titre,
          ISBN: log.ISBN,
          EISBN: log.EISBN,
          contenu: log.contenu,
          dateA: log.dateA
        }));
      }

      // Mise à jour de la source de données du tableau
      this.dataSource = new MatTableDataSource(this.listeLogs);
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.matSort;
    } catch (err) {
      console.error(`Error fetching logs: ${err.message || err}`);
    }
  }

  async deleteLog(id:string){
    let idLog=Number(id)
    this.logs$ = this.logsService
      .deleteLog(idLog)
      .pipe(tap(() => (this.getAllLogs())));
  }

  //Ajouter la valeur pour l'input
  addValue(val:string){
    let idLog=document.getElementById('idLog')
    if(idLog)
       { // @ts-ignore
         idLog.value=val
       }
  }

  //exporter les données en format xlsx
  async exportToExcel() {
    try {
      const dateNow = new Date().getUTCDate();
      const element = document.getElementById('table-logs');

      if (element) {
        const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Liste-logs-' + dateNow);
        XLSX.writeFile(wb, this.fileName);
      } else {
        console.error('Element with id "table-logs" not found.');
      }
    } catch (err) {
      console.error(`Error exporting to Excel: ${err.message || err}`);
    }
  }

}
