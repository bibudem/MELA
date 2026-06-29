import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";

import { Observable } from "rxjs";
import { catchError, tap } from "rxjs/operators";

import { ErrorHandlerService } from "./error-handler.service";


@Injectable({
  providedIn: "root",
})
export class MonographieFormulaireService {
  [x: string]: any;
  private url = "/api/monographie";

  httpOptions: { headers: HttpHeaders } = {
    headers: new HttpHeaders({ "Content-Type": "application/json" }),
  };

  constructor(
    private errorHandlerService: ErrorHandlerService,
    private http: HttpClient
  ) {}


//chercher toute la liste avec pagination, filtrage et tri
  fetchAll(page: number = 1, pageSize: number = 50, search: string = '', sortBy: string = 'id', sortDir: string = 'asc', typeRessource: string = ''): Observable<any> {
    let url = `${this.url}/all?page=${page}&pageSize=${pageSize}`;
    if (search) {
      url += `&search=${encodeURIComponent(search)}`;
    }
    url += `&sortBy=${encodeURIComponent(sortBy)}&sortDir=${sortDir.toLowerCase()}`;
    if (typeRessource) {
      url += `&typeRessource=${encodeURIComponent(typeRessource)}`;
    }
    
    return this.http
      .get<any>(url, { responseType: "json" })
      .pipe(
        tap((_) => console.log("fetched monographies page " + page + (search ? " search: " + search : '') + ` sort: ${sortBy} ${sortDir}`)),
        catchError(
          this.errorHandlerService.handleError<any>("fetchAll", { data: [], totalItems: 0 })
        )
      );
  }

  //chercher toute la liste
  fetchAllFournissuers(): Observable<any[]> {
    return this.http
      .get<any[]>(this.url+'/all/fournisseurs', { responseType: "json" })
      .pipe(
        tap((_) => console.log("fetched fournisseurs")),
        catchError(
          this.errorHandlerService.handleError<any[]>("fetchAllFournissuers", [])
        )
      );
  }
}
