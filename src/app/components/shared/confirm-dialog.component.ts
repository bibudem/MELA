import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface ConfirmDialogData {
  titre: string;
  message: string;
  btnLabel?: string;
  btnIcon?: string;
  btnColor?: 'danger' | 'primary';
  hideWarning?: boolean;
}

@Component({
  selector: 'app-confirm-dialog',
  template: `
    <div class="confirm-dialog-container">
      <div class="confirm-dialog-header">
        <span class="confirm-dialog-icon" [class.icon-bg-primary]="data.btnColor === 'primary'">
          <i [class]="data.btnIcon || 'icon-trash'"></i>
        </span>
        <h2 class="confirm-dialog-title">{{ data.titre }}</h2>
      </div>
      <mat-dialog-content class="confirm-dialog-body">
        <p>{{ data.message }}</p>
        <p class="confirm-dialog-warning" *ngIf="!data.hideWarning">Cette action est irréversible.</p>
      </mat-dialog-content>
      <mat-dialog-actions class="confirm-dialog-actions">
        <button mat-button class="btn-annuler" (click)="dialogRef.close(false)">
          Annuler
        </button>
        <button mat-flat-button class="btn-confirmer" [class.btn-confirmer-primary]="data.btnColor === 'primary'" (click)="dialogRef.close(true)" cdkFocusInitial>
          <i [class]="(data.btnIcon || 'icon-trash') + ' mr-1'"></i> {{ data.btnLabel || 'Supprimer' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .confirm-dialog-container {
      min-width: 380px;
      max-width: 440px;
    }
    .confirm-dialog-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 24px 12px;
      border-bottom: 1px solid #f0f0f0;
    }
    .confirm-dialog-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: #fde8ea;
      color: #dc3545;
      font-size: 16px;
      flex-shrink: 0;
    }
    .icon-bg-primary { background: #e0eaff !important; color: #1a56db !important; }
    .confirm-dialog-title {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #212529;
    }
    .confirm-dialog-body {
      padding: 16px 24px !important;
      max-height: none !important;
    }
    .confirm-dialog-body p {
      margin: 0 0 6px;
      font-size: 14px;
      color: #495057;
      line-height: 1.5;
    }
    .confirm-dialog-warning {
      font-size: 12px !important;
      color: #adb5bd !important;
    }
    .confirm-dialog-actions {
      padding: 12px 24px 20px !important;
      justify-content: flex-end !important;
      gap: 10px;
    }
    .btn-annuler {
      color: #6c757d;
      border: 1px solid #dee2e6;
      padding: 6px 18px;
      border-radius: 5px;
      font-size: 13px;
    }
    .btn-annuler:hover { background: #f8f9fa; }
    .btn-confirmer {
      background: #dc3545 !important;
      color: #fff !important;
      padding: 6px 18px;
      border-radius: 5px;
      font-size: 13px;
    }
    .btn-confirmer:hover { background: #b02a37 !important; }
    .btn-confirmer-primary { background: #1a56db !important; }
    .btn-confirmer-primary:hover { background: #1344b0 !important; }
  `]
})
export class ConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {}
}
