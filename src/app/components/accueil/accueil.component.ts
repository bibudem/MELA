import {Component, Input, OnInit, ViewChild} from '@angular/core';
import {HomeService} from "../../services/home.service";
import {Observable} from "rxjs";
import {TranslateService} from "@ngx-translate/core";
import {MonographieFormulaireService} from "../../services/monographie-formulaire.service";
import {MethodesGlobal} from "../../lib/MethodesGlobal";
import {Router} from "@angular/router";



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

  listeFournissuers: any = [];

  //importer les fonctions global
  methodesGlobal: MethodesGlobal = new MethodesGlobal();


  constructor(private homeService: HomeService,
              private translate:TranslateService,
              private monographieFormulaireService: MonographieFormulaireService,
              private router: Router) {

  }

  ngOnInit(): void {
    this.getCount();

    this.creerTableauFournisseurs();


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
//chercher la liste des fournisseurs
  async creerTableauFournisseurs() {
    try {
      this.fournissuers$ = this.monographieFormulaireService.fetchAllFournissuers();
      // @ts-ignore
      await this.fournissuers$.toPromise().then(res => {
        for (let i = 0; i < res.length; i++) {
          this.listeFournissuers[i]={
            "id":res[i].idFournisseur,
            "programmes":res[i].programmes,
            "nom":res[i].nom,
            "dateA":res[i].dateA,
            "dateM":res[i].dateM,
          }
        }
      });
    } catch(err) {
      console.error(`Error : ${err.Message}`);
    }
  }

  rechercherMotCle(value:string){
      localStorage.setItem('textFiltre',value.toString());
      this.reload('/monographies/liste');
  }
  rechercherParFourniseur(value:string){
    localStorage.setItem('textFiltre',value.toString());
    this.reload('/monographies/liste');
  }
  async reload(url: string): Promise<boolean> {
    await this.router.navigateByUrl('.', { skipLocationChange: true });
    return this.router.navigateByUrl(url);
  }
}
