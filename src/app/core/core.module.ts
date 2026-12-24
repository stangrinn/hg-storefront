import { APP_BASE_HREF } from '@angular/common';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { ApolloModule } from 'apollo-angular';


import { environment } from '../../environments/environment';
import { SharedModule } from '../shared/shared.module';

import { APOLLO_CLIENT_PROVIDER } from './apollo-client-provider';
import { AboutMeComponent } from './components/about-me/about-me.component';
import { AccountLinkComponent } from './components/account-link/account-link.component';
import { AppDownloadComponent } from './components/app-download/app-download.component';
import { AssetGalleryComponent } from './components/asset-gallery/asset-gallery.component';
import { GalleryViewerComponent } from './components/gallery-viewer/gallery-viewer.component';
import { VideoEndCardComponent } from './components/video-end-card/video-end-card.component';
import { VideoTeaserDirective } from './components/video-end-card/video-teaser.directive';
import { FavouriteToggleComponent } from './components/favourite-toggle/favourite-toggle.component';
import { InterestFormComponent } from './components/interest-form/interest-form.component';
import { InterestPageComponent } from './components/interest-page/interest-page.component';
import { InterestResultComponent } from './components/interest-result/interest-result.component';
import { FavouritesDrawerComponent } from './components/favourites-drawer/favourites-drawer.component';
import { SavedToggleComponent } from './components/saved-toggle/saved-toggle.component';
import { CollectionBreadcrumbsComponent } from './components/collection-breadcrumbs/collection-breadcrumbs.component';
import { CollectionsMenuMobileComponent } from './components/collections-menu-mobile/collections-menu-mobile.component';
import { CollectionsMenuComponent } from './components/collections-menu/collections-menu.component';
import { LayoutFooterComponent } from './components/layout/layout-footer.component';
import { LayoutHeaderComponent } from './components/layout/layout-header.component';
import { LayoutComponent } from './components/layout/layout.component';
import { MobileMenuToggleComponent } from './components/mobile-menu-toggle/mobile-menu-toggle.component';
import { PrivacyPolicyComponent } from './components/privacy-policy/privacy-policy.component';
import { ProductCardComponent } from './components/product-card/product-card.component';
import { ProductDetailComponent } from './components/product-detail/product-detail.component';
import { ProductListControlsComponent } from './components/product-list-controls/product-list-controls.component';
import { PageStateComponent } from './components/page-state/page-state.component';
import { ProductListComponent } from './components/product-list/product-list.component';
import { ProductSearchBarComponent } from './components/product-search-bar/product-search-bar.component';
import { ContactComponent } from './components/contact/contact.component';
import { TermsComponent } from './components/terms/terms.component';
import { SupportComponent } from './components/support/support.component';
import { TopReviewsComponent } from './components/top-reviews/top-reviews.component';
import { buildIconLibrary } from './icon-library';
import { DefaultInterceptor } from './providers/data/interceptor';

const CORE_COMPONENTS = [
    ProductListComponent,
    PageStateComponent,
    AppDownloadComponent,
    ProductDetailComponent,
    AboutMeComponent,
    SupportComponent,
    ContactComponent,
    TermsComponent,
    PrivacyPolicyComponent,
    AccountLinkComponent,
    LayoutComponent,
    LayoutHeaderComponent,
    LayoutFooterComponent,
    CollectionsMenuComponent,
    CollectionsMenuMobileComponent,
    MobileMenuToggleComponent,
    ProductCardComponent,
    CollectionBreadcrumbsComponent,
    ProductListControlsComponent,
    ProductSearchBarComponent,
    AssetGalleryComponent,
    GalleryViewerComponent,
    VideoEndCardComponent,
    VideoTeaserDirective,
    FavouriteToggleComponent,
    FavouritesDrawerComponent,
    SavedToggleComponent,
    InterestFormComponent,
    InterestPageComponent,
    InterestResultComponent,
];

@NgModule({
    declarations: [
        ...CORE_COMPONENTS,
        TopReviewsComponent,
    ],
    imports: [
        HttpClientModule,
        SharedModule,
        BrowserModule,
        ApolloModule,
    ],
    providers: [
        { provide: HTTP_INTERCEPTORS, useClass: DefaultInterceptor, multi: true },
        { provide: APP_BASE_HREF, useValue: environment.baseHref },
        APOLLO_CLIENT_PROVIDER,
    ],
    exports: [
        ...CORE_COMPONENTS,
    ],
})
export class CoreModule {
    constructor(library: FaIconLibrary) {
        buildIconLibrary(library);
    }
}
