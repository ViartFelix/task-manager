import {ComponentFixture, TestBed} from '@angular/core/testing';
import { AppComponent } from './app.component';
import {TestProviders} from "./test/test-providers";
import {AuthService} from "./service/auth.service";
import {Router} from "@angular/router";

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;

  let authService: AuthService;
  let router: Router

  // ------

  const getRoot = (): HTMLElement => fixture.nativeElement

  const getByTestId = <T extends HTMLElement>(testId: string): T =>
    getRoot().querySelector<T>(`[data-testid="${testId}"]`)!

  // -----

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [...TestProviders],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent)
    component = fixture.componentInstance

    authService = TestBed.inject(AuthService)
    router = TestBed.inject(Router)

    fixture.detectChanges()
  });

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it(`should have the 'tm-front' title`, () => {
    expect(component.title).toEqual('tm-front');
  });

  describe("navigation", () => {
    describe("when not auth", () => {
      beforeEach(() => {
        jest.spyOn(authService, 'isAuth').mockReturnValue(false)
        fixture.detectChanges()
      })

      it('should display a login link', () => {
        const link = getByTestId('login-link')

        expect(link).toBeTruthy()
        expect(link.getAttribute("href")).toBe('/login')
        expect(link.textContent!.toLowerCase()).toContain('login')
      });

      it('should display a register link', () => {
        const link = getByTestId('register-link')

        expect(link).toBeTruthy()
        expect(link.getAttribute("href")).toBe('/register')
        expect(link.textContent!.toLowerCase()).toContain('register')
      });

      it('should not display the tasks link nor the disconnect button', () => {
        expect(getByTestId('tasks-link')).toBeNull()
        expect(getByTestId('disconnect-button')).toBeNull()
      });
    })

    describe("when auth", () => {
      beforeEach(() => {
        jest.spyOn(authService, 'isAuth').mockReturnValue(true)

        fixture.detectChanges()
      })

      it('should not display the login and register links', () => {
        expect(getByTestId('login-link')).toBeNull()
        expect(getByTestId('register-link')).toBeNull()
      });

      it('should display a tasks link that goes to /task with the "tasks" text inside', () => {
        const taskLink = getByTestId('tasks-link')

        expect(taskLink).toBeTruthy()
        expect(taskLink.getAttribute('href')).toBe('/task')
        expect(taskLink.textContent!.toLowerCase()).toContain('tasks')
      });

      describe("disconnect button", () => {
        let disconnectButton: HTMLButtonElement;
        let logoutActionSpy: jest.SpyInstance<void, []>
        let routerSpy: jest.SpyInstance

        beforeEach(() => {
          disconnectButton = getByTestId('disconnect-button')
          logoutActionSpy = jest.spyOn(authService, 'logout').mockImplementation((): void => {})
          routerSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true)

          fixture.detectChanges()
        })

        it('should display a disconnect button with the "disconnect" text inside', () => {
          expect(disconnectButton).toBeTruthy()
          expect(disconnectButton.textContent!.toLowerCase()).toContain('disconnect')
        });

        it('should be a button', () => {
          expect(disconnectButton.nodeName).toBe('BUTTON')
          expect(disconnectButton).toBeInstanceOf(HTMLButtonElement)
        });

        describe("when clicked", () => {
          it('should call the logout method on the auth service', () => {
            disconnectButton.click()

            expect(logoutActionSpy).toHaveBeenCalledTimes(1)
          });

          it('should redirect to the login page', () => {
            disconnectButton.click()

            expect(routerSpy).toHaveBeenCalledTimes(1)
            expect(routerSpy).toHaveBeenCalledWith(['login'])
          });
        })
      })
    })
  })
});
