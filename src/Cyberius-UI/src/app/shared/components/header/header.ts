import { Component, computed, HostListener, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { ThemeService } from '../../../core/services/theme.service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {
  faAddressBook,
  faArrowRight,
  faArrowRightFromBracket,
  faArrowRightToBracket,
  faBars,
  faBell,
  faBookmark,
  faCode,
  faEnvelopesBulk,
  faHouse,
  faMagnifyingGlass,
  faMoon,
  faPenToSquare,
  faSun,
  faTag,
  faUser,
  faUsers,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { LoginModal } from '../../../features/auth/login-modal/login-modal';
import { AuthService } from '../../../core/services/auth.service';
import { RegisterModal } from '../../../features/auth/register-modal/register-modal';
import { FormsModule } from '@angular/forms';
import { NotificationService } from '../../../core/services/notification.service';

type ModalView = 'none' | 'login' | 'register';

@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterModule, LoginModal, RegisterModal, FontAwesomeModule, FormsModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit, OnDestroy {
  themeService = inject(ThemeService);
  authService = inject(AuthService);
  notifications = inject(NotificationService);
  private router = inject(Router);

  protected readonly moonIcon = faMoon;
  protected readonly sunIcon = faSun;
  protected readonly faCode = faCode;
  protected readonly faArrowRightToBracket = faArrowRightToBracket;
  protected readonly faArrowRightFromBracket = faArrowRightFromBracket;
  protected readonly faUser = faUser;
  protected readonly faBookmark = faBookmark;
  protected readonly faXmark = faXmark;
  protected readonly faBars = faBars;
  protected readonly faTag = faTag;
  protected readonly faMagnifyingGlass = faMagnifyingGlass;
  protected readonly faArrowRight = faArrowRight;
  protected readonly faPenToSquare = faPenToSquare;

  isScrolled = signal(false);
  isMobileMenuOpen = signal(false);
  showUserMenu = signal(false);
  showSearch = signal(false);
  showNotifications = signal(false);
  searchQuery = signal('');
  modal = signal<ModalView>('none');

  navLinks = [
    { label: 'Главная', cmd: 'home', key: '~', href: '/', exact: true, icon: faHouse },
    { label: 'Статьи', cmd: 'posts', key: '>', href: '/posts', exact: false, icon: faEnvelopesBulk },
    { label: 'Обо мне', cmd: 'about', key: '@', href: '/about', exact: false, icon: faAddressBook },
  ];

  /** Текущий путь для строки приглашения: ~/posts/some-slug */
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  readonly promptPath = computed(() => {
    const path = (this.url() ?? '/').split(/[?#]/)[0].replace(/\/$/, '');
    const short = path.length > 28 ? path.slice(0, 27) + '…' : path;
    return '~' + short;
  });

  ngOnInit(): void {
    // Подключаем SignalR если уже авторизован
    if (this.authService.isAuthenticated()) {
      this.notifications.connect();
    }
  }

  ngOnDestroy(): void {
    this.notifications.disconnect();
  }

  @HostListener('window:scroll')
  onScroll() {
    this.isScrolled.set(window.scrollY > 20);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const el = event.target as HTMLElement;
    if (!el.closest('.user-menu-wrapper')) this.showUserMenu.set(false);
    if (!el.closest('.search-wrapper')) this.showSearch.set(false);
    if (!el.closest('.notifications-wrapper')) this.showNotifications.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.showSearch.set(false);
    this.searchQuery.set('');
    this.showNotifications.set(false);
  }

  toggleNotifications(event: MouseEvent): void {
    event.stopPropagation();
    this.showSearch.set(false);
    this.showUserMenu.set(false);
    this.showNotifications.update((v) => !v);
    if (this.showNotifications()) {
      this.notifications.markAllRead();
    }
  }

  toggleMenu() {
    this.isMobileMenuOpen.update((v) => !v);
  }
  closeMenu() {
    this.isMobileMenuOpen.set(false);
  }
  openLogin() {
    this.modal.set('login');
  }
  openRegister() {
    this.modal.set('register');
  }
  closeModal() {
    this.modal.set('none');
  }

  toggleUserMenu(event: MouseEvent) {
    event.stopPropagation();
    this.showSearch.set(false);
    this.showNotifications.set(false);
    this.showUserMenu.update((v) => !v);
  }

  closeUserMenu() {
    this.showUserMenu.set(false);
  }

  toggleSearch(event: MouseEvent) {
    event.stopPropagation();
    this.showNotifications.set(false);
    this.showUserMenu.set(false);
    this.showSearch.update((v) => !v);
    if (this.showSearch()) {
      setTimeout(() => document.getElementById('header-search')?.focus(), 50);
    }
  }

  submitSearch(): void {
    const q = this.searchQuery().trim();
    if (!q) return;
    this.router.navigate(['/posts'], { queryParams: { q } });
    this.showSearch.set(false);
    this.searchQuery.set('');
  }

  logout() {
    this.authService.logout();
    this.showUserMenu.set(false);
  }
  protected readonly faUsers = faUsers;
  protected readonly faBell = faBell;
}
