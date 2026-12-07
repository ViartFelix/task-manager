import {HttpEvent, HttpHandlerFn, HttpInterceptorFn, HttpRequest} from "@angular/common/http";
import {Observable} from "rxjs";
import {environment} from "../../environments/environment";

/**
 * Prepends the API Url to the request if it starts with "/"
 * @param req
 * @param next
 * @constructor
 */
export const ApiRelativePathInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> => {
  const baseApiUrl: string = environment.api.url
  const requestUrl: string = req.url

  if(requestUrl.startsWith('/')) {
    const clone = req.clone({
      url: baseApiUrl + requestUrl
    })

    return next(clone)
  } else {
    return next(req)
  }
}
