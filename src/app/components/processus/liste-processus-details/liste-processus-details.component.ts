import { Component, OnInit, AfterViewInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MethodesGlobal } from '../../../lib/MethodesGlobal';
import { ProcessusService } from '../../../services/processus.service';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-liste-processus-details',
  templateUrl: './liste-processus-details.component.html',
  styleUrls: ['./liste-processus-details.component.css']
})
export class ListeProcessusDelailsComponent implements OnInit, AfterViewInit, OnDestroy {

  displayedColumns = ['numero', 'id', 'titre', 'dateA', 'actions'];
  dataSource = new MatTableDataSource<any>([]);

  isLoading  = true;
  totalItems = 0;

  textRechercher = '';
  currentPage    = 1;
  pageSize       = 50;
  sortBy         = 'id_details';
  sortDir: 'asc' | 'desc' | '' = 'desc';

  readonly pageSizes = [25, 50, 100, 200];

  idProcessus = '';
  fileName    = 'liste-processus.xlsx';

  methodesGlobal: MethodesGlobal = new MethodesGlobal();

  private destroy$      = new Subject<void>();
  private filterSubject = new Subject<string>();

  @ViewChild(MatSort) private sortRef!: MatSort;

  constructor(
    private processusService: ProcessusService,
    private translate: TranslateService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog
  ) {}

  get totalPages(): number  { return Math.max(1, Math.ceil(this.totalItems / this.pageSize)); }
  get rangeDebut(): number  { return this.totalItems === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1; }
  get rangeFin(): number    { return Math.min(this.currentPage * this.pageSize, this.totalItems); }

  ngOnInit(): void {
    if (!this.methodesGlobal.ifAdminFunction()) {
      this.router.navigate(['/not-acces']);
      return;
    }

    this.idProcessus = this.route.snapshot.paramMap.get('id') ?? '';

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
      this.sortDir     = (event.direction as 'asc' | 'desc' | '') || 'desc';
      this.currentPage = 1;
      this.chargerDonnees();
    });

    if (this.idProcessus) {
      this.chargerDonnees();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  chargerDonnees(): void {
    this.isLoading = true;
    this.processusService
      .fetchAllDetailsPagines(this.idProcessus, this.currentPage, this.pageSize, this.textRechercher, this.sortBy, this.sortDir)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.dataSource.data = (res.data || []).map((item: any, index: number) => ({
            numero:     (this.currentPage - 1) * this.pageSize + index + 1,
            id_details: item.id_details,
            id:         item.id,
            forme:      item.forme,
            titre:      item.titre,
            dateA:      item.dateA
          }));
          this.totalItems = res.totalItems;
          this.isLoading  = false;
        },
        error: (err: any) => {
          console.error('Erreur chargement détails processus :', err);
          this.isLoading = false;
        }
      });
  }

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

  applyFilter(value: string): void {
    this.filterSubject.next(value);
  }

  confirmerSuppression(id_details: string): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        titre:   this.translate.instant('message.supprimer-titre'),
        message: this.translate.instant('message.supprimer-text')
      }
    });
    ref.afterClosed().pipe(takeUntil(this.destroy$)).subscribe(confirme => {
      if (confirme) { this.deleteProcessusDetails(id_details); }
    });
  }

  deleteProcessusDetails(id: string): void {
    this.processusService.deleteDetails(Number(id))
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next:  () => this.chargerDonnees(),
        error: (err: any) => console.error('Erreur suppression :', err)
      });
  }

  async exportToExcel(): Promise<void> {
    try {
      const dateNow = new Date().getUTCDate();
      const element = document.getElementById('tableau-processus');
      if (element) {
        const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(element);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'details-processus-' + dateNow);
        XLSX.writeFile(wb, this.fileName);
      }
    } catch (err: any) {
      console.error('Erreur export Excel :', err.message || err);
    }
  }
}
