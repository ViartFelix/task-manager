import {inject, Injectable} from "@angular/core";
import {Observable} from "rxjs";
import {WhoAmIResponse} from "../core/model/user";
import {API_URL} from "../consts";
import {HttpClient} from "@angular/common/http";

/**
 * User-related
 */
@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly url: string = `${API_URL}/user`

  public whoAmI(): Observable<WhoAmIResponse> {
    return this.http.get<WhoAmIResponse>(`${this.url}/whoami`)
  }
}
