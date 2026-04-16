import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild
} from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MonographieFormulaireService } from '../../../services/monographie-formulaire.service';

@Component({
  selector: 'app-periodique-liste',
  templateUrl: './monographie-liste.component.html',
  styleUrls: ['./monographie-liste.component.css']
})
export class MonographieListeComponent implements OnInit, OnDestroy {

  // Colonnes affichées dans le tableau
  displayedColumns: string[] = [
    'numero', 'titre', 'modeAchat', 'ISBN', 'EISBN',
    'fournisseur', 'editeur', 'kanopyID', 'typeAcquisition',
    'dateDerniereModif', 'consulter'
  ];

  dataSource = new MatTableDataSource<any>([]);
  isLoading = true;
  textRechercher = '';
  totalItems = 0;
  currentPage = 1;
  pageSize = 50;
  sortBy = 'id';       // Colonne de tri par défaut
  sortDir = 'asc';     // Direction de tri (asc/desc)

  // Évite les memory leaks — désinscrit tous les observables au destroy
  private destroy$ = new Subject<void>();

  // Debounce sur la saisie du filtre (300ms)
  private filterSubject = new Subject<string>();

  // Injection du paginator via setter pour pagination SERVEUR
  @ViewChild(MatPaginator, { static: false }) set paginator(p: MatPaginator) {
    if (p) {
      // ⚠️ NE PAS attacher le paginator au dataSource !
      // Cela forcerait la pagination côté client (conflit avec serveur)
      // À la place, on écoute les changements de page
      p.page.pipe(takeUntil(this.destroy$)).subscribe(event => {
        this.currentPage = event.pageIndex + 1;
        this.pageSize = event.pageSize;
        this.chargerDonnees();
      });
    }
  }

  // Injection du sort via setter pour TRI SERVEUR
  @ViewChild(MatSort, { static: false }) set sort(s: MatSort) {
    if (s) {
      // ⚠️ NE PAS attacher le sort au dataSource !
      // À la place, écouter les changements de tri et recharger depuis serveur
      s.sortChange.pipe(takeUntil(this.destroy$)).subscribe(event => {
        this.sortBy = event.active;
        this.sortDir = event.direction === 'desc' ? 'desc' : 'asc';
        this.currentPage = 1; // Réinitialiser à page 1
        this.chargerDonnees();
      });
    }
  }

  constructor(private monographieListeService: MonographieFormulaireService) {}

  ngOnInit(): void {
    // Debounce : attend 300ms après la dernière frappe avant de filtrer
    // Envoie le filtre au SERVEUR (pagination serveur)
    this.filterSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(search => {
      this.textRechercher = search.trim();
      this.currentPage = 1; // Réinitialiser à page 1 lors du filtre
      this.chargerDonnees();
    });

    // Lecture unique du localStorage au démarrage
    this.textRechercher = localStorage.getItem('textFiltre') ?? '';

    this.chargerDonnees();
  }

  ngOnDestroy(): void {
    // Compléter le subject pour désinscrire tous les observables
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Observable direct sans async/await ni .toPromise() imbriqués
  chargerDonnees(): void {
    this.isLoading = true;
    this.monographieListeService.fetchAll(this.currentPage, this.pageSize, this.textRechercher, this.sortBy, this.sortDir)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          // .map() natif au lieu d'une boucle for manuelle
          this.dataSource.data = res.data.map((item: any) => ({
            numero:           item.id,
            idRevue:          item.id,
            modeAchat:        item.modeAchatNom,
            titre:            item.titre,
            ISBN:             item.ISBN,
            EISBN:            item.EISBN,
            kanopyID:         item.kanopyID,
            forme:            item.forme,
            fournisseur:      item.fournisseur,
            editeur:          item.editeur,
            typeAcquisition:  item.typeAcquisition,
            dateA:            item.dateAj,
            dateM:            item.dateMod,
          }));

          // Récupérer le total pour le paginator
          this.totalItems = res.totalItems;
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error('Erreur lors du chargement des monographies :', err);
          this.isLoading = false;
        }
      });
  }

  //  Filtre envoyé au SERVEUR via Subject debounced
  applyFilter(value: string): void {
    this.filterSubject.next(value);
  }

  //  Vide le filtre et recharge depuis le serveur
  viderFiltre(): void {
    this.textRechercher = '';
    localStorage.removeItem('textFiltre');
    this.currentPage = 1;
    this.chargerDonnees();
  }

  // trackBy pour éviter de re-rendre toutes les lignes du tableau
  // Angular réutilise les lignes existantes au lieu de les recréer
  trackById(_index: number, row: any): number {
    return row.idRevue;
  }

  // Conservé pour rétrocompatibilité si utilisé ailleurs dans le template
  afficherForme(forme: string): string {
    return forme === 'revue' ? 'Monographie' : 'Film';
  }
}