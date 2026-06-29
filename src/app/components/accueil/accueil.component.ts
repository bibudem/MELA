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


  totalRevues = '0'
  totalFilms = '0'
  totalPrets = '0'
  totalRessources = '0'
  lastDateM = ''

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
        this.totalRevues = res.totalRevues.toLocaleString('fr-CA')
        this.totalFilms = res.totalFilms.toLocaleString('fr-CA')
        this.totalPrets = res.totalPrets.toLocaleString('fr-CA')
        this.totalRessources = (res.totalRevues + res.totalFilms + res.totalPrets).toLocaleString('fr-CA')
        this.lastDateM = res.lastDateM
      });
    } catch(err) {
      console.error(`Error : ${err.Message}`);
    }
  }


  rechercherMotCle(value: string) {
    const etat = { textRechercher: value.trim(), currentPage: 1, pageSize: 30, sortBy: 'titre', sortDir: 'asc' };
    localStorage.setItem('monographie-liste-etat', JSON.stringify(etat));
    this.reload('/monographies/liste');
  }

  rechercherParMode(value: string) {
    const etat = { textRechercher: value.trim(), currentPage: 1, pageSize: 30, sortBy: 'titre', sortDir: 'asc' };
    localStorage.setItem('monographie-liste-etat', JSON.stringify(etat));
    this.reload('/monographies/liste');
  }
  async reload(url: string): Promise<boolean> {
    await this.router.navigateByUrl('.', { skipLocationChange: true });
    return this.router.navigateByUrl(url);
  }
}
