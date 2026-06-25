import {Component, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from "@angular/material/table";
import {MatPaginator} from "@angular/material/paginator";
import {MatDialog} from "@angular/material/dialog";
import {MethodesGlobal} from "../../lib/MethodesGlobal";
import {TranslateService} from "@ngx-translate/core";
import {MatSort} from "@angular/material/sort";
import * as XLSX from "xlsx";
import {LogService} from "../../services/log.service";
import {ConfirmDialogComponent} from "../shared/confirm-dialog.component";

@Component({
  selector: 'app-logs',
  templateUrl: './logs.component.html',
  styleUrls: ['./logs.component.css']
})
export class LogsComponent implements OnInit {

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
              private translate: TranslateService,
              private dialog: MatDialog) { }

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

  confirmerSuppression(idLog: any): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        titre: this.translate.instant('message.supprimer-titre'),
        message: this.translate.instant('message.supprimer-text')
      }
    });
    ref.afterClosed().subscribe(confirme => {
      if (confirme) this.deleteLog(idLog);
    });
  }

  deleteLog(id: any): void {
    this.logsService.deleteLog(Number(id)).subscribe(() => this.getAllLogs());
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
