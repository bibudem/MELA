import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ViewChild
} from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MonographieFormulaireService } from '../../../services/monographie-formulaire.service';
import { RevueFormulaireService } from '../../../services/revue-formulaire.service';
import { FilmFormulaireService } from '../../../services/film-formulaire.service';
import { PretFormulaireService } from '../../../services/pret-formulaire.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  selector: 'app-periodique-liste',
  templateUrl: './monographie-liste.component.html',
  styleUrls: ['./monographie-liste.component.css']
})
export class MonographieListeComponent implements OnInit, AfterViewInit, OnDestroy {

  displayedColumns: string[] = [
    'numero', 'titre', 'modeAchat', 'ISBN', 'EISBN',
    'fournisseur', 'editeur', 'kanopyID', 'typeAcquisition',
    'dateDerniereModif', 'actions'
  ];

  dataSource = new MatTableDataSource<any>([]);
  isLoading  = true;
  totalItems = 0;

  textRechercher  = '';
  typeRessource   = '';
  currentPage     = 1;
  pageSize        = 30;
  sortBy  = 'dateDerniereModif';
  sortDir: 'asc' | 'desc' | '' = 'desc';

  readonly pageSizes = [30, 50, 100, 200, 500];

  private readonly STORAGE_KEY = 'monographie-liste-etat';
  private destroy$      = new Subject<void>();
  private filterSubject = new Subject<string>();

  @ViewChild(MatSort) private sortRef!: MatSort;

  constructor(
    private monographieListeService: MonographieFormulaireService,
    private revueService:            RevueFormulaireService,
    private filmService:             FilmFormulaireService,
    private pretService:             PretFormulaireService,
    private dialog:                  MatDialog,
    private router:                  Router
  ) {}

  // ── Getters pour la pagination ─────────────────────────────────

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalItems / this.pageSize));
  }

  get rangeDebut(): number {
    return this.totalItems === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get rangeFin(): number {
    return Math.min(this.currentPage * this.pageSize, this.totalItems);
  }

  // ── Cycle de vie ───────────────────────────────────────────────

  ngOnInit(): void {
    this.restaurerEtat();

    this.filterSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(texte => {
      this.textRechercher = texte.trim();
      this.currentPage    = 1;
      this.chargerDonnees();
    });
  }

  ngAfterViewInit(): void {
    this.sortRef.sortChange.pipe(takeUntil(this.destroy$)).subscribe(event => {
      this.sortBy      = event.active;
      this.sortDir     = event.direction || 'asc';
      this.currentPage = 1;
      this.chargerDonnees();
    });

    this.chargerDonnees();
  }

  ngOnDestroy(): void {
    this.sauvegarderEtat();
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── Chargement des données ─────────────────────────────────────

  chargerDonnees(): void {
    this.isLoading = true;
    this.monographieListeService
      .fetchAll(this.currentPage, this.pageSize, this.textRechercher, this.sortBy, this.sortDir, this.typeRessource)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.dataSource.data = res.data.map((item: any) => ({
            numero:          item.id,
            idRevue:         item.id,
            modeAchat:       item.modeAchatNom,
            titre:           item.titre,
            ISBN:            item.ISBN,
            EISBN:           item.EISBN,
            kanopyID:        item.kanopyID,
            forme:           item.forme,
            fournisseur:     item.fournisseur,
            editeur:         item.editeur,
            typeAcquisition: item.typeAcquisition,
            source:          item.source,
            dateA:           item.dateAj,
            dateM:           item.dateMod,
            dateDerniere:    (item.dateMod && (!item.dateAj || item.dateMod > item.dateAj))
                               ? item.dateMod
                               : (item.dateAj || null),
          }));
          this.totalItems = res.totalItems;
          this.isLoading  = false;
          this.sauvegarderEtat();
        },
        error: (err: any) => {
          console.error('Erreur lors du chargement des monographies :', err);
          this.isLoading = false;
        }
      });
  }

  // ── Pagination manuelle ────────────────────────────────────────

  allerPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.currentPage) { return; }
    this.currentPage = page;
    this.chargerDonnees();
  }

  changerTaille(event: Event): void {
    this.pageSize    = +(event.target as HTMLSelectElement).value;
    this.currentPage = 1;
    this.chargerDonnees();
  }

  // ── Filtre ─────────────────────────────────────────────────────

  applyFilter(value: string): void {
    this.filterSubject.next(value);
  }

  viderFiltre(): void {
    this.textRechercher = '';
    this.currentPage    = 1;
    localStorage.removeItem(this.STORAGE_KEY);
    this.chargerDonnees();
  }

  changerTypeRessource(type: string): void {
    this.typeRessource = type;
    this.currentPage   = 1;
    this.chargerDonnees();
  }

  // ── Navigation ────────────────────────────────────────────────

  voirFiche(row: any): void {
    this.sauvegarderEtat();
    const base = this.routeBase(row.source);
    this.router.navigate([`/${base}`, row.idRevue]);
  }

  modifierFiche(row: any): void {
    this.sauvegarderEtat();
    const base = this.routeBase(row.source);
    this.router.navigate([`/${base}/edit`, row.idRevue]);
  }

  private routeBase(source: string): string {
    if (source === 'film') { return 'film'; }
    if (source === 'pret') { return 'pret'; }
    return 'monographie';
  }

  // ── Suppression ───────────────────────────────────────────────

  supprimerItem(row: any): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '440px',
      data: {
        titre:   'Confirmer la suppression',
        message: `Voulez-vous vraiment supprimer « ${row.titre} » ?`
      }
    });
    ref.afterClosed().pipe(takeUntil(this.destroy$)).subscribe((confirme: boolean) => {
      if (!confirme) { return; }
      const svc = row.source === 'film' ? this.filmService
                : row.source === 'pret' ? this.pretService
                : this.revueService;
      svc.delete(row.idRevue)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next:  () => this.chargerDonnees(),
          error: (err: any) => console.error('Erreur suppression :', err)
        });
    });
  }

  // ── Utilitaires ───────────────────────────────────────────────

  trackById(_index: number, row: any): number { return row.idRevue; }

  afficherForme(forme: string): string {
    return forme === 'revue' ? 'Monographie' : 'Film';
  }

  // ── État (localStorage) ───────────────────────────────────────

  private sauvegarderEtat(): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify({
      textRechercher: this.textRechercher,
      typeRessource:  this.typeRessource,
      currentPage:    this.currentPage,
      pageSize:       this.pageSize,
      sortBy:         this.sortBy,
      sortDir:        this.sortDir
    }));
  }

  private restaurerEtat(): void {
    const json = localStorage.getItem(this.STORAGE_KEY);
    if (!json) { return; }
    try {
      const s = JSON.parse(json);
      this.textRechercher = s.textRechercher ?? '';
      this.typeRessource  = s.typeRessource  ?? '';
      this.currentPage    = s.currentPage    ?? 1;
      this.pageSize       = s.pageSize       ?? 30;
      this.sortBy         = s.sortBy         ?? 'dateDerniereModif';
      this.sortDir        = s.sortDir        ?? 'desc';
    } catch { /* données corrompues */ }
  }
}
