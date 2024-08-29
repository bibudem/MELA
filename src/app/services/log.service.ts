import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { catchError, tap } from "rxjs/operators";
import { ErrorHandlerService } from "./error-handler.service";

@Injectable({
  providedIn: "root",
})
export class LogService {
  // Définition de l'URL de base pour les appels API
  private url = "/api/";

  // Options HTTP avec en-tête JSON
  httpOptions: { headers: HttpHeaders } = {
    headers: new HttpHeaders({ "Content-Type": "application/json" }),
  };

  constructor(
    private errorHandlerService: ErrorHandlerService,
    private http: HttpClient
  ) {}

  /**
   * Envoie un journal (log) au serveur pour l'ajouter à la base de données.
   * @param log Le journal à ajouter
   * @returns Observable de la réponse du serveur
   */
  postLog(log: any): Observable<any> {
    const url = `${this.url}log/add`;
    console.log(log);
    return this.http
      .post<Partial<any>>(url, log, this.httpOptions)
      .pipe(
        catchError(this.errorHandlerService.handleError<any>("post log"))
      );
  }

  /**
   * Supprime un journal (log) par son identifiant.
   * @param id L'identifiant du journal à supprimer
   * @returns Observable de la réponse du serveur
   */
  deleteLog(id: number): Observable<any> {
    const url = `${this.url}log/delete/${id}`;
    return this.http
      .delete<any>(url, this.httpOptions)
      .pipe(
        catchError(this.errorHandlerService.handleError<any>('delete log'))
      );
  }

  /**
   * Récupère la liste de tous les journaux (logs).
   * @returns Observable contenant la liste des journaux
   */
  allLogs(): Observable<any[]> {
    const url = `${this.url}log/all`;
    return this.http
      .get<any[]>(url, { responseType: "json" })
      .pipe(
        tap(() => console.log("liste des logs récupérée")),
        catchError(
          this.errorHandlerService.handleError<any[]>("all logs", [])
        )
      );
  }
}
