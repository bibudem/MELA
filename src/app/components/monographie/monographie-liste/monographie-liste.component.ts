import {AfterViewInit, Component, Input, OnInit, ViewChild} from '@angular/core';
import { Observable } from "rxjs";
import {MatTableDataSource} from "@angular/material/table";
import {MatSort} from "@angular/material/sort";
import { MatPaginator } from '@angular/material/paginator';
import {MethodesGlobal} from "../../../lib/MethodesGlobal";
import {MonographieFormulaireService} from "../../../services/monographie-formulaire.service";



@Component({
  selector: 'app-periodique-liste',
  templateUrl: './monographie-liste.component.html',
  styleUrls: ['./monographie-liste.component.css']
})
export class MonographieListeComponent implements OnInit{
 //les entêts du tableau
  displayedColumns = ['numero','titre','modeAchat','ISBN','EISBN','fournisseur','editeur','kanopyID','typeAcquisition','dateDerniereModif','consulter'];
  listeMonographies: any[] = [];
  // @ts-ignore
  dataSource: MatTableDataSource<ListePeriodique>;

  @ViewChild(MatPaginator) paginator:  any;

  @ViewChild(MatSort)  matSort : MatSort | any;

  isLoading = true;

  //importer les fonctions global
  methodesGlobal: MethodesGlobal = new MethodesGlobal();

  monographies$: Observable<any[]> | undefined;

  //prendre la valeur d'un input
  getValue(value:string){
    return value.trim();
  }

  //garder les titre rechercher dans les filtres
  textRechercher=''

  ifAdmin=false;

  constructor(private monographieListeService: MonographieFormulaireService) {

  }
//appliquer filtre
  applyFilter(filterValue: string) {
    localStorage.setItem('textFiltre','')
    this.textRechercher=this.historiqueRechercheZone()
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // Datasource defaults to lowercase matches
    // @ts-ignore
    this.dataSource.filter = filterValue;

  }


  async ngOnInit() {
    //creation du tableau
    this.creerTableau();

    this.textRechercher=this.historiqueRechercheZone()

  }


  //fonction doit etre async pour attendre la reponse de la bd
  async creerTableau() {
    try {
      this.monographies$ = await this.fetchAll();

      this.monographies$.toPromise().then(res => {
        //Arrêter l'animation de chargement
        this.isLoading = false;

        if(res!== undefined){
          for (let i = 0; i < res.length; i++) {
            this.listeMonographies[i]={
              "numero":i+1,
              "idRevue":res[i].id,
              "modeAchat":res[i].modeAchatNom,
              "titre":res[i].titre,
              "ISBN":res[i].ISBN,
              "EISBN":res[i].EISBN,
              "kanopyID":res[i].kanopyID,
              "forme":res[i].forme,
              "fournisseur":res[i].fournisseur,
              "editeur":res[i].editeur,
              "typeAcquisition":res[i].typeAcquisition,
              "dateA":res[i].dateAj,
              "dateM":res[i].dateMod
            }
          }

        }


        // Redéfinir le contenu de la table avec la pagination est la recherche une fois que le resultat de la bd est returné
        this.dataSource = new MatTableDataSource(this.listeMonographies);
        if (this.textRechercher != '') {
          this.applyFilter(this.textRechercher)
        }
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.matSort;



      });
    } catch(err) {
      console.error(`Error : ${err.Message}`);
      //
    }
  }

//recouperer la liste des periodiques
  fetchAll(): Observable<any[]> {
    return this.monographieListeService.fetchAll();
  }

  //garder les key pour le filtre de recherche
  historiqueRechercheZone(){
    let result=''
    // @ts-ignore
    let textFiltre=document.getElementById('textFiltre').value
    if(textFiltre!='')
       localStorage.setItem('textFiltre',textFiltre)

    if(localStorage.getItem('textFiltre'))
      { // @ts-ignore
        result=localStorage.getItem('textFiltre')
      }

    return result
  }
    //vider le filtre
  viderFiltre(){
    // @ts-ignore
    if(document.getElementById('textFiltre').value){
      // @ts-ignore
      document.getElementById('textFiltre').value=''
      localStorage.setItem('textFiltre','')
      this.applyFilter('')
    }

  }
  afficherForme(forme:string){
    if(forme=='revue'){
      return 'Monographie';
    }
    else
      return 'Film'
  }
}

