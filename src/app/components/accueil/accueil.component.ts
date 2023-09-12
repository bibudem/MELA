import {Component, Input, OnInit, ViewChild} from '@angular/core';
import {HomeService} from "../../services/home.service";
import {Observable} from "rxjs";
import {TranslateService} from "@ngx-translate/core";
import {MonographieFormulaireService} from "../../services/monographie-formulaire.service";
import {MethodesGlobal} from "../../lib/MethodesGlobal";
import {Router} from "@angular/router";
import {OutilsService} from "../../services/outils.service";



@Component({
  selector: 'app-accueil',
  templateUrl: './accueil.component.html',
  styleUrls: ['./accueil.component.css']
})
export class AccueilComponent implements OnInit {
  // @ts-ignore
  @ViewChild("chart") chart: ChartComponent;


  totalRevues=0
  totalFilms=0
  lastDateM=''

  counts$: Observable<any> | undefined;

  //creer la liste des plateforme
  fournissuers$: Observable<any> | undefined;

  listeMode: any = [];

  //importer les fonctions global
  methodesGlobal: MethodesGlobal = new MethodesGlobal();


  constructor(private homeService: HomeService,
              private translate:TranslateService,
              private monographieFormulaireService: MonographieFormulaireService,
              private router: Router,
              private outilsService: OutilsService,) {

  }

  ngOnInit(): void {
    this.getCount();
    //liste des mode d'achat
    this.methodesGlobal.creerTbModes(this.listeMode,this.outilsService);
  }

  async getCount() {
    try {
      this.counts$ = this.homeService.getCount();
      // @ts-ignore
      await this.counts$.toPromise().then(res => {
        //console.log(res)
        this.totalRevues=res.totalRevues.toLocaleString()
        this.totalFilms=res.totalFilms.toLocaleString()
        this.lastDateM=res.lastDateM.toLocaleString()
      });
    } catch(err) {
      console.error(`Error : ${err.Message}`);
    }
  }


  rechercherMotCle(value:string){
      localStorage.setItem('textFiltre',value.toString());
      this.reload('/monographies/liste');
  }
  rechercherParMode(value:string){
    localStorage.setItem('textFiltre',value.toString());
    this.reload('/monographies/liste');
  }
  async reload(url: string): Promise<boolean> {
    await this.router.navigateByUrl('.', { skipLocationChange: true });
    return this.router.navigateByUrl(url);
  }
}
