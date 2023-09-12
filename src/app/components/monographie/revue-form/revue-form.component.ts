import { Component, OnInit, ViewChild } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { Observable } from "rxjs";
import { Revue } from "src/app/models/Revue";
import { tap } from "rxjs/operators";
import { MonographieFormulaireService } from "../../../services/monographie-formulaire.service";
import { NgForm } from '@angular/forms';
import { MethodesGlobal } from "../../../lib/MethodesGlobal";
import { ListeChoixOptions } from "../../../lib/ListeChoixOptions";
import { TranslateService } from "@ngx-translate/core";
import { Location } from '@angular/common';
import { NgbDate, NgbDateStruct } from "@ng-bootstrap/ng-bootstrap";
import { RevueFormulaireService } from "../../../services/revue-formulaire.service";
import { isNumber, padNumber, toInteger } from "@ng-bootstrap/ng-bootstrap/util/util";
import { OutilsService } from "../../../services/outils.service";

@Component({
  selector: "app-revue-form",
  templateUrl: "./revue-form.component.html",
  styleUrls: ["./revue-form.component.css"],
})
export class RevueFormComponent implements OnInit {
  bouttonAction = '';
  revues$: Observable<any[]> | undefined;
  // @ts-ignore
  revue: Revue = {};
  idRevue: number = -1;
  methodesGlobal: MethodesGlobal = new MethodesGlobal();
  listeChoixOptions: ListeChoixOptions = new ListeChoixOptions();
  lstBibliotheque: any = [];
  listeModeAchat: any = [];
  lstTypeAcquisition: any = [];
  fonds$: Observable<any> | undefined;
  listeFonds: any = [];
  arrayAnnee: any = [];
  periodeAnnees: any = [];
  conditionIdRevue = false;
  action = 'add';
  ifAdmin = false;
  placeholderDatAcquisition = 'yyyy-mm-jj';
  placeholderPubLigne = 'yyyy-mm-jj';
  selectfonds: any = [];
  // @ts-ignore
  @ViewChild('closebutton') closebutton: any;
  titreFond: any;

  constructor(
    private revueService: RevueFormulaireService,
    private monographieFormulaireService: MonographieFormulaireService,
    private route: ActivatedRoute,
    private router: Router,
    private translate: TranslateService,
    private outilsService: OutilsService,
    private _location: Location
  ) {}

  ngOnInit(): void {
    this.ifAdmin = this.methodesGlobal.ifAdminFunction();
    if (!this.methodesGlobal.ifAdminFunction()) {
      this.router.navigate(['/not-acces']);
    }

    this.translate.get('btn-ajouter').subscribe((res: string) => {
      this.bouttonAction = res;
    });
    this.methodesGlobal.afficher('addBoutton');
    this.methodesGlobal.nonAfficher('saveBoutton');

    if (this.route.snapshot.paramMap.get("id") != 'add') {
      this.idRevue = Number(this.route.snapshot.paramMap.get("id"));
      if (this.idRevue) {
        this.remplireFiche(this.idRevue);
        this.conditionIdRevue = true;
      } else {
        this.reload('/404');
      }
    }
    if (this.route.snapshot.paramMap.get("id") == 'add') {
      this.conditionIdRevue = false;
      this.action = 'add';
      this.idRevue = 0;
    }
    this.anneeOptions();
    this.methodesGlobal.creerTbModes(this.listeModeAchat, this.outilsService);
    this.creerTableauFons();
  }

  backClicked() {
    this._location.back();
  }

  async remplireFiche(id: number) {
    this.action = 'save';
    this.translate.get('btn-enregistrer').subscribe((res: string) => {
      this.bouttonAction = res;
    });
    this.methodesGlobal.nonAfficher('addBoutton');
    this.methodesGlobal.afficher('saveBoutton');

    this.revues$ = this.consulter(id);
    // @ts-ignore
    await this.revues$.subscribe(res => {
      this.revue = res[0];
      if (this.revue.publicationEnLigne) {
        this.placeholderPubLigne = this.revue.publicationEnLigne;
      }
      if (this.revue.dateAcquisition) {
        this.placeholderDatAcquisition = this.revue.dateAcquisition;
      }
      let fondsP = res[0].fond.split(',');
      for (let ft of fondsP) {
        if (ft != '') {
          this.selectfonds.push(ft);
        }
      }
      this.revue.fond = this.selectfonds;
      localStorage.setItem('titre', this.revue.titre);
      localStorage.setItem('idRevue', this.revue.idRevue.toString());
    });
  }

  goBack(): void {
    this.router.navigate(['/monographies/liste']);
  }

  post(revue: Revue): void {
    this.revues$ = this.revueService
      .post(revue)
      .pipe(tap(() => this.goBack()));
  }

  update(revue: Revue): void {
    this.revues$ = this.revueService
      .update(revue)
      .pipe(tap(() => this.methodesGlobal.afficher('alert-periodique')));
  }

  delete(id: number): void {
    this.revues$ = this.revueService
      .delete(id)
      .pipe(tap(() => this.goBack()));
  }

  consulter(id: number) {
    return this.revueService.consulter(id);
  }

  async reload(url: string): Promise<boolean> {
    await this.router.navigateByUrl('.', { skipLocationChange: true });
    return this.router.navigateByUrl(url);
  }

  onSubmit(f: NgForm) {
    // @ts-ignore
    const action = document.getElementById('action').value;
    const champs: any = {
      idRevue: this.idRevue,
      modeAchat: '',
      titre: '',
      ISBN: '',
      EISBN: '',
      auteur: '',
      editeur: '',
      edition: '',
      fournisseur: '',
      sujet: '',
      plateforme: '',
      publicationEnLigne: '',
      nbrExemplaire: '',
      nbrUsagers: '',
      DOI: '',
      type: '',
      responsabilite: '',
      typeAcquisition: '',
      prix: '',
      periodeBudgetaire: '',
      dateAcquisition: '',
      bibliotheque: '',
      fond: '',
      PO: '',
      note: ''
    };

    for (let key in champs) {
      if (f.value[key]) {
        switch (key) {
          case 'publicationEnLigne':
          case 'dateAcquisition':
            champs[key] = this.methodesGlobal.convertDateObjectToString(f.value[key]);
            break;
          case 'fond':
            champs[key] = this.methodesGlobal.multiValeurCreator(f.value[key]);
            break;
          default:
            champs[key] = f.value[key];
        }
      }
    }


    this.revue = champs;
    const donneesValider: any = { 'titre': this.revue.titre, 'modeAchat': this.revue.modeAchat };
    switch (action) {
      case 'save':
        if (this.methodesGlobal.validationDonneesForm(donneesValider)) {
          this.onFermeModal();
          this.update(this.revue);
          setTimeout(() => this.reload('/monographie/' + this.idRevue), 1500);
        }
        break;
      case 'add':
        if (this.methodesGlobal.validationDonneesForm(donneesValider)) {
          this.onFermeModal();
          this.post(this.revue);
        }
        break;
    }
  }

  onFermeModal() {
    this.closebutton.nativeElement.click();
  }

  async creerTableauFons() {
    try {
      this.fonds$ = this.outilsService.allFonds();
      // @ts-ignore
      await this.fonds$.toPromise().then(res => {
        for (let i = 0; i < res.length; i++) {
          if (res[i].idFond == this.revue.fond) {
            this.titreFond = res[i].titre;
          }
          this.listeFonds[i] = {
            "id": res[i].idFond,
            "nom": res[i].titre
          };
        }
      });
    } catch (err) {
      console.error(`Error : ${err.Message}`);
    }
  }

  anneeOptions() {
    let anneeNow = new Date().getFullYear();
    let anneePeriod = anneeNow;
    let i = 0;
    while (i <= (anneeNow - 2019)) {
      this.arrayAnnee[i] = anneeNow - i;
      this.periodeAnnees[i] = anneePeriod + '-' + (anneePeriod - 1);
      anneePeriod = anneePeriod - 1;
      i++;
    }
  }
}
