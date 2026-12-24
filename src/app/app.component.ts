import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { ChildrenOutletContexts, NavigationEnd, Router } from '@angular/router';
import { Observable, Subscription } from 'rxjs';
import { filter, map, startWith } from 'rxjs/operators';

import { GetCollectionsQuery, GetCollectionsQueryVariables } from './common/generated-types';
import { GET_COLLECTIONS } from './common/graphql/documents.graphql';
import { routeAnimations, fadeAnimation, slideAnimation } from './core/animations/route-animations';
import { FavouritesService } from './core/providers/favourites/favourites.service';
import { DataService } from './core/providers/data/data.service';
import { StateService } from './core/providers/state/state.service';

@Component({
    selector: 'hgart-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    animations: [fadeAnimation, routeAnimations, slideAnimation],
})
export class AppComponent implements OnInit, OnDestroy {
    isDarkTheme = true;
    private readonly subscriptions = new Subscription();
    /** Drives the Saved (favourites) drawer; the key predates the cart being replaced by favourites. */
    cartDrawerVisible$: Observable<boolean>;
    favouritesCount$: Observable<number>;
    mobileNavVisible$: Observable<boolean>;
    isHomePage$: Observable<boolean>;
    isCollectionPage$: Observable<boolean>;
    isProductPage$: Observable<boolean>;
    /** Every page except the landing uses the flat secondary header on desktop. */
    isSecondaryPage$: Observable<boolean>;
    topCollections$: Observable<GetCollectionsQuery['collections']['items']>;

    navigation = {
        support: [
            {name: 'Help', href: '#'},
            {name: 'Track order', href: '#'},
            {name: 'Shipping', href: '#'},
            {name: 'Returns', href: '#'},
        ],
        company: [
            {name: 'About', href: '#'},
            {name: 'Blog', href: '#'},
            {name: 'Corporate responsibility', href: '#'},
            {name: 'Press', href: '#'},
        ],
    };

    constructor(private router: Router,
                private stateService: StateService,
                private dataService: DataService,
                private favourites: FavouritesService,
                private contexts: ChildrenOutletContexts,
                @Inject(PLATFORM_ID) private platformId: object) {
    }

    ngOnInit(): void {
        // Track entry pages once in the shell, rather than in disposable artwork components.
        this.subscriptions.add(this.router.events.pipe(
            filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        ).subscribe(event => {
            if (!event.urlAfterRedirects.startsWith('/product/')) {
                this.stateService.setState('productPageReferrer', event.urlAfterRedirects);
            }
        }));
        if (isPlatformBrowser(this.platformId)) {
            this.isDarkTheme = window.localStorage.getItem('hgart-theme') !== 'light';
        }
        this.cartDrawerVisible$ = this.stateService.select(state => state.cartDrawerOpen);
        this.favouritesCount$ = this.favourites.count$;
        this.mobileNavVisible$ = this.stateService.select(state => state.mobileNavMenuIsOpen);
        this.isProductPage$ = this.router.events.pipe(
            filter((event): event is NavigationEnd => event instanceof NavigationEnd),
            map(event => event.urlAfterRedirects.startsWith('/product/')),
            startWith(this.router.url.startsWith('/product/')),
        );
        this.isCollectionPage$ = this.router.events.pipe(
            filter((event): event is NavigationEnd => event instanceof NavigationEnd),
            map(event => event.urlAfterRedirects.startsWith('/category/')),
            startWith(this.router.url.startsWith('/category/')),
        );
        this.isHomePage$ = this.router.events.pipe(
            filter((event): event is NavigationEnd => event instanceof NavigationEnd),
            map((event: NavigationEnd) => event.url === '/'),
        );
        this.isSecondaryPage$ = this.isHomePage$.pipe(map(isHomePage => !isHomePage));
        this.topCollections$ = this.dataService.query<GetCollectionsQuery, GetCollectionsQueryVariables>(GET_COLLECTIONS, {
            options: {take: 25, topLevelOnly: true}
        }).pipe(
            map(({collections}) => collections.items)
        );
    }

    ngOnDestroy(): void {
        this.subscriptions.unsubscribe();
    }

    toggleTheme() {
        this.isDarkTheme = !this.isDarkTheme;
        if (isPlatformBrowser(this.platformId)) {
            window.localStorage.setItem('hgart-theme', this.isDarkTheme ? 'dark' : 'light');
        }
    }

    openCartDrawer() {
        this.stateService.setState('mobileNavMenuIsOpen', false);
        this.stateService.setState('cartDrawerOpen', true);
    }

    closeCartDrawer() {
        this.stateService.setState('cartDrawerOpen', false);
    }

    /**
     * Get route animation state for smooth page transitions
     * Includes URL params to trigger animation on param changes
     */
    getRouteAnimationData() {
        const context = this.contexts.getContext('primary');
        const route = context?.route?.snapshot;
        const animation = route?.data?.['animation'];
        const params = route?.params;
        
        // Combine animation state with params to trigger on param changes
        return animation ? `${animation}-${JSON.stringify(params)}` : '';
    }
}
