import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";

import { Observable } from "rxjs";
import { catchError, tap } from "rxjs/operators";

import { ErrorHandlerService } from "./error-handler.service";

import {Revue} from "../models/Revue";


@Injectable({
  providedIn: "root",
})
export class RevueFormulaireService {
  [x: string]: any;
  private url = "/api/revue";

  httpOptions: { headers: HttpHeaders } = {
    headers: new HttpHeaders({ "Content-Type": "application/json" }),
  };

  constructor(
    private errorHandlerService: ErrorHandlerService,
    private http: HttpClient
  ) {}

  post(revue: Revue): Observable<any> {
    return this.http
      .post<Partial<Revue>>(this.url+'/add', revue, this.httpOptions)
      .pipe(catchError(this.errorHandlerService.handleError<any>("post")));
  }

  update(revue: Revue): Observable<any> {
    console.log(revue);
    return this.http
      .put<Revue>(this.url+'/save', revue, this.httpOptions)
      .pipe(catchError(this.errorHandlerService.handleError<any>("update")));
  }

  delete(id: number): Observable<any> {
    console.log(this.url+`/delete/${id}`);
    const url = this.url+`/delete/${id}`;

    return this.http
      .delete<Revue>(url, this.httpOptions)
      .pipe(catchError(this.errorHandlerService.handleError<any>("delete")));
  }
  consulter(id: number): Observable<any> {
    //console.log(id);
    const url = this.url+`/fiche/${id}`;
    return this.http
      .get<Revue>(url, { responseType: "json" })
      .pipe(catchError(this.errorHandlerService.handleError<any>("consulter")));

  }

}
