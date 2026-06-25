import {Component, OnInit, ViewChild} from '@angular/core';
import {Observable} from "rxjs";
import {MatTableDataSource} from "@angular/material/table";
import {MatPaginator} from "@angular/material/paginator";
import {MatSort} from "@angular/material/sort";
import {MatDialog} from "@angular/material/dialog";
import {MethodesGlobal} from "../../../lib/MethodesGlobal";
import {ProcessusService} from "../../../services/processus.service";
import {TranslateService} from "@ngx-translate/core";
import {tap} from "rxjs/operators";
import * as XLSX from "xlsx";
import {ActivatedRoute, Router} from "@angular/router";
import {ConfirmDialogComponent} from "../../shared/confirm-dialog.component";

@Component({
  selector: 'app-liste-processus-details',
  templateUrl: './liste-processus-details.component.html',
  styleUrls: ['./liste-processus-details.component.css']
})
export class ListeProcessusDelailsComponent implements OnInit {

  processus$: Observable<any[]> | undefined;

  codes:any=[]

  //les entêts du tableau
  displayedColumns = ['numero','id','titre','dateA','actions'];
  listeProcessus: any = [];
  // @ts-ignore
  dataSource: MatTableDataSource<any>;

  selectedProcessus: string | undefined;

  @ViewChild(MatPaginator) paginator:  any;

  @ViewChild(MatSort)  matSort : MatSort | any;

  // @ts-ignore
  @ViewChild('closebutton') closebutton:any;

  //importer les fonctions global
  methodesGlobal: MethodesGlobal = new MethodesGlobal();

  /*name of the excel-file which will be downloaded. */
  fileName= 'liste-processus.xlsx';

  routerChek :string = ''

  idProcessus: string = '';

  constructor(private processusService: ProcessusService,
              private translate: TranslateService,
              private route: ActivatedRoute,
              private router: Router,
              private dialog: MatDialog) { }

  //appliquer filtre
  applyFilter(filterValue: string) {
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // Datasource defaults to lowercase matches
    // @ts-ignore
    this.dataSource.filter = filterValue;
  }

  ngOnInit(): void {
    //lire l'url
    this.routerChek = this. router.url.toString();

    // @ts-ignore
    this.idProcessus = this.route.snapshot.paramMap.get("id");
    //console.log(this.idProcessus);
    //prendre la fiche
    if(this.idProcessus!=null){
      this.getAllProcessusDelails(this.idProcessus);
      }
    //ajout de niveau de securité
    if(!this.methodesGlobal.ifAdminFunction()){
      this.router.navigate(['/not-acces']);
    }
    }
  async getAllProcessusDelails(id:string) {
    try {
      let titre  ='';
      this.listeProcessus=[];
      this.processus$ = this.processusService.fetchAllDetails(id);
      // @ts-ignore
      await this.processus$.toPromise().then(res => {
        //console.log(res);
        if(res!== undefined){
          for (let i = 0; i < res.length; i++) {
            this.listeProcessus[i]={
              "numero":i+1,
              "id_details":res[i].id_details,
              "id":res[i].id,
              "forme":res[i].forme,
              "titre":res[i].titre,
              "dateA":res[i].dateA
            }
          }
        }

        // Redéfinir le contenu de la table avec la pagination est la recherche une fois que le resultat de la bd est returné
        this.dataSource = new MatTableDataSource(this.listeProcessus);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.matSort;
        //console.log(this.dataSource);
      });
    } catch(err) {
      console.error(`Error : ${err.Message}`);
    }
  }

  confirmerSuppression(id_details: string): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        titre: this.translate.instant('message.supprimer-titre'),
        message: this.translate.instant('message.supprimer-text')
      }
    });
    ref.afterClosed().subscribe(confirme => {
      if (confirme) this.deleteProcessusDetails(id_details);
    });
  }

  async deleteProcessusDetails(id:string){
    let idP=Number(id)
    this.processus$ = this.processusService
      .deleteDetails(idP)
      .pipe(tap(() => (this.getAllProcessusDelails(this.idProcessus))));
  }

  //exporter les données en format xlsx
  async exportToExcel() {
    try {
      const dateNow = new Date().getUTCDate();
      const element = document.getElementById('tableau-processus');

      if (element) {
        const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'details-processus-' + dateNow);
        XLSX.writeFile(wb, this.fileName);
      } else {
        console.error('Element with id "tableau-processus" not found.');
      }
    } catch (err) {
      console.error(`Error exporting to Excel: ${err.message || err}`);
    }
  }

}
