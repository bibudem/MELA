import { Component, OnInit, ViewChild } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { Observable, take } from "rxjs";
import { Revue } from "src/app/models/Revue";
import { TranslateService } from "@ngx-translate/core";
import { Location } from '@angular/common';
import { NgForm } from '@angular/forms';

import { MethodesGlobal } from "../../../lib/MethodesGlobal";
import { ListeChoixOptions } from "../../../lib/ListeChoixOptions";
import { RevueFormulaireService } from "../../../services/revue-formulaire.service";
import { OutilsService } from "../../../services/outils.service";

@Component({
  selector: "app-revue-form",
  templateUrl: "./revue-form.component.html",
  styleUrls: ["./revue-form.component.css"],
})
export class RevueFormComponent implements OnInit {

  bouttonAction = '';
  // Garde ceci uniquement pour consulter (fiche)
  revues$?: Observable<any[]>;

  revue: Revue = {} as Revue;

  idRevue = -1;
  conditionIdRevue = false;
  action: 'add' | 'save' = 'add';

  ifAdmin = false;
  placeholderDatAcquisition = 'yyyy-mm-jj';
  placeholderPubLigne = 'yyyy-mm-jj';

  methodesGlobal = new MethodesGlobal();
  listeChoixOptions = new ListeChoixOptions();

  listeModeAchat: any[] = [];
  fonds$?: Observable<any>;
  listeFonds: any[] = [];
  fondSelection: string[] = [];
  selectfonds: any[] = [];
  titreFond: any;

  arrayAnnee: any[] = [];
  periodeAnnees: any[] = [];

  // @ts-ignore
  @ViewChild('closebutton') closebutton: any;

  constructor(
    private revueService: RevueFormulaireService,
    private route: ActivatedRoute,
    private router: Router,
    private translate: TranslateService,
    private outilsService: OutilsService,
    private _location: Location
  ) {}

  ngOnInit(): void {
    this.ifAdmin = this.methodesGlobal.ifAdminFunction();
    if (!this.ifAdmin) {
      this.router.navigate(['/not-acces']);
      return;
    }

    this.translate.get('btn-ajouter').subscribe((res: string) => this.bouttonAction = res);

    this.methodesGlobal.afficher('addBoutton');
    this.methodesGlobal.nonAfficher('saveBoutton');

    const paramId = this.route.snapshot.paramMap.get("id");

    if (paramId && paramId !== 'add') {
      this.idRevue = Number(paramId);
      if (this.idRevue > 0) {
        this.remplireFiche(this.idRevue);
        this.conditionIdRevue = true;
      } else {
        this.reload('/404');
        return;
      }
    } else {
      // add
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

private csvToArray(csv: any): string[] {
  if (!csv) return [];
  return String(csv).split(',').map(s => s.trim()).filter(Boolean);
}

private arrayToCsv(arr: any): string {
  if (!arr) return '';
  return Array.isArray(arr) ? arr.join(',') : String(arr);
}

  remplireFiche(id: number) {
    this.action = 'save';
    this.translate.get('btn-enregistrer').subscribe((res: string) => this.bouttonAction = res);

    this.methodesGlobal.nonAfficher('addBoutton');
    this.methodesGlobal.afficher('saveBoutton');

    // On s'abonne explicitement (take(1))
    this.consulter(id).pipe(take(1)).subscribe({
      next: (res: any) => {
        // Ton backend renvoie apparemment un tableau
        const r = Array.isArray(res) ? res[0] : res;
        this.revue = r;

        if (this.revue.publicationEnLigne) this.placeholderPubLigne = this.revue.publicationEnLigne;
        if (this.revue.dateAcquisition) this.placeholderDatAcquisition = this.revue.dateAcquisition;

        this.selectfonds = [];
        const fondStr = r?.fond ?? '';
        const fondsP = String(fondStr).split(',');
        for (const ft of fondsP) if (ft) this.selectfonds.push(ft);
        
        this.revue = r;
        this.fondSelection = this.csvToArray(this.revue.fond);


        localStorage.setItem('titre', this.revue.titre ?? '');
        localStorage.setItem('idRevue', String(this.revue.idRevue ?? id));
      },
      error: (err) => console.error('Erreur consulter:', err)
    });
  }

  consulter(id: number) {
    return this.revueService.consulter(id);
  }

  goBack(): void {
    this.router.navigate(['/monographies/liste']);
  }

  async reload(url: string): Promise<boolean> {
    await this.router.navigateByUrl('.', { skipLocationChange: true });
    return this.router.navigateByUrl(url);
  }

  // ✅ POST avec subscribe
  post(revue: Revue): void {
    this.revueService.post(revue).pipe(take(1)).subscribe({
      next: () => this.goBack(),
      error: (err) => console.error('Erreur post:', err)
    });
  }

  // ✅ UPDATE avec subscribe + message succès
  update(revue: Revue): void {
    this.revueService.update(revue).pipe(take(1)).subscribe({
      next: () => {
        // Affiche ton message succès
        this.methodesGlobal.afficher('alert-periodique');

        // Reload après succès (pas avant)
        setTimeout(() => this.reload('/monographie/' + this.idRevue), 1500);
      },
      error: (err) => console.error('Erreur update:', err)
    });
  }

  // ✅ DELETE avec subscribe
  delete(id: number): void {
    this.revueService.delete(id).pipe(take(1)).subscribe({
      next: () => this.goBack(),
      error: (err) => console.error('Erreur delete:', err)
    });
  }

  onFermeModal() {
    // attention: closebutton existe uniquement dans le modal enregistrer
    if (this.closebutton?.nativeElement) this.closebutton.nativeElement.click();
  }

  onSubmit(f: NgForm) {
    
  console.log('[onSubmit] triggered');
  console.log('[onSubmit] this.action=', this.action, 'idRevue=', this.idRevue);
  console.log('[onSubmit] form value=', f?.value);

    // ✅ Ne plus lire le DOM : on utilise this.action
    const action = this.action;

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

    for (const key in champs) {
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

    const donneesValider: any = { titre: this.revue.titre, modeAchat: this.revue.modeAchat };

    if (!this.methodesGlobal.validationDonneesForm(donneesValider)) return;

    this.onFermeModal();

    if (action === 'save') {
      this.update(this.revue);
    } else {
      this.post(this.revue);
    }
  }

  creerTableauFons() {
    this.outilsService.allFonds().pipe(take(1)).subscribe({
      next: (res: any[]) => {
        this.listeFonds = res.map((x: any) => ({ id: x.idFond, nom: x.titre }));
      },
      error: (err) => console.error('Erreur allFonds:', err)
    });
  }

  anneeOptions() {
    const anneeNow = new Date().getFullYear();
    let anneePeriod = anneeNow;
    let i = 0;

    while (i <= (anneeNow - 2019)) {
      this.arrayAnnee[i] = anneeNow - i;
      this.periodeAnnees[i] = anneePeriod + '-' + (anneePeriod - 1);
      anneePeriod--;
      i++;
    }
  }
}