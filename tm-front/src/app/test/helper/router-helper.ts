import {ActivatedRoute, convertToParamMap, ParamMap} from "@angular/router";

type ActivatedRouteProvider = {
  provide: typeof ActivatedRoute,
  useValue: {
    snapshot: {
      paramMap: ParamMap
    }
  }
}

/**
 * Test helper for the Activated Route
 */
export class RouterHelper {
  /**
   * Helper to provide an activated route with params
   * @param params
   */
  static provideActivatedRoute(params: Record<string, string | number> = {}): null | ActivatedRouteProvider {
    if( 0 === Object.length ) return null

    return {
      provide: ActivatedRoute,
      useValue: {
        snapshot: {
          paramMap: convertToParamMap(params)
        }
      }
    }
  }
}
