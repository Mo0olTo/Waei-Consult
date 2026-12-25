
import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import {
  NavigationEnd,
  Router,
  ActivatedRouteSnapshot,
} from '@angular/router';
import { filter } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SeoService {
  private readonly router = inject(Router);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  private readonly document = inject(DOCUMENT);

  private readonly baseUrl = 'https://www.waei-consult.com';

  private readonly defaultTitle = 'واعي | مختبر الشركات';

  private readonly defaultDescription =
    'واعي مختبر شركات. استشارات وحوكمة ودعم لاتخاذ القرار، لنقل المؤسسات من معالجة المشكلات إلى قرارات استباقية تدعم النمو والاستدامة.';

  // One shared OG image for all pages
  private readonly ogImage =
    `${this.baseUrl}/images/logo/og-image.webp`;

  constructor() {
    // Update SEO after every successful navigation
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        const navigation = event as NavigationEnd;
        this.updateSeo(navigation.urlAfterRedirects);
      });

    // Handle SEO if navigation already happened
    if (this.router.navigated) {
      this.updateSeo(this.router.url);
    }
  }

  private updateSeo(url: string): void {
    const route = this.getDeepestRoute(
      this.router.routerState.snapshot.root
    );

    const pageTitle = route.title ?? this.defaultTitle;

    const pageDescription =
      typeof route.data['description'] === 'string'
        ? route.data['description']
        : this.defaultDescription;

    const canonicalUrl = this.getCanonicalUrl(url);

    // Browser title
    this.title.setTitle(pageTitle);

    // Meta description
    this.meta.updateTag({
      name: 'description',
      content: pageDescription,
    });

    // Open Graph
    this.meta.updateTag({
      property: 'og:title',
      content: pageTitle,
    });

    this.meta.updateTag({
      property: 'og:description',
      content: pageDescription,
    });

    this.meta.updateTag({
      property: 'og:url',
      content: canonicalUrl,
    });

    this.meta.updateTag({
      property: 'og:image',
      content: this.ogImage,
    });

    this.meta.updateTag({
      property: 'og:image:width',
      content: '1200',
    });

    this.meta.updateTag({
      property: 'og:image:height',
      content: '630',
    });

    this.meta.updateTag({
      property: 'og:image:type',
      content: 'image/webp',
    });

    this.meta.updateTag({
      property: 'og:image:alt',
      content: 'واعي | مختبر الشركات',
    });

    this.meta.updateTag({
      property: 'og:type',
      content: 'website',
    });

    this.meta.updateTag({
      property: 'og:site_name',
      content: 'واعي | مختبر الشركات',
    });

    // Twitter / X
    this.meta.updateTag({
      name: 'twitter:card',
      content: 'summary_large_image',
    });

    this.meta.updateTag({
      name: 'twitter:title',
      content: pageTitle,
    });

    this.meta.updateTag({
      name: 'twitter:description',
      content: pageDescription,
    });

    this.meta.updateTag({
      name: 'twitter:image',
      content: this.ogImage,
    });

    // Canonical URL
    this.updateCanonicalUrl(canonicalUrl);
  }

  private getDeepestRoute(
    route: ActivatedRouteSnapshot
  ): ActivatedRouteSnapshot {
    let currentRoute = route;

    while (currentRoute.firstChild) {
      currentRoute = currentRoute.firstChild;
    }

    return currentRoute;
  }

  private getCanonicalUrl(url: string): string {
    // Remove query parameters and hash
    const cleanPath = url.split(/[?#]/)[0];

    // Normalize trailing slash
    const normalizedPath =
      cleanPath === '/'
        ? '/'
        : cleanPath.replace(/\/+$/, '');

    return `${this.baseUrl}${normalizedPath}`;
  }

  private updateCanonicalUrl(url: string): void {
    let canonical =
      this.document.querySelector<HTMLLinkElement>(
        'link[rel="canonical"]'
      );

    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.rel = 'canonical';
      this.document.head.appendChild(canonical);
    }

    canonical.href = url;
  }
}
