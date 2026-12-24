import { Route } from '@angular/router';

import { AboutMeComponent } from './core/components/about-me/about-me.component';
import { AppDownloadComponent } from './core/components/app-download/app-download.component';
import { ContactComponent } from './core/components/contact/contact.component';
import { InterestPageComponent } from './core/components/interest-page/interest-page.component';
import { PrivacyPolicyComponent } from './core/components/privacy-policy/privacy-policy.component';
import { ProductDetailComponent } from './core/components/product-detail/product-detail.component';
import { PageStateComponent } from './core/components/page-state/page-state.component';
import { ProductListComponent } from './core/components/product-list/product-list.component';
import { TermsComponent } from './core/components/terms/terms.component';
import { SupportComponent } from './core/components/support/support.component';

export const routes: Route[] = [
    {
        path: '',
        component: ProductListComponent,
        pathMatch: 'full',
        data: { animation: 'HomePage' },
    },
    {
        path: 'about',
        component: AboutMeComponent,
        data: { animation: 'AboutPage' },
    },
    {
        path: 'app',
        component: AppDownloadComponent,
        data: { animation: 'AppPage' },
    },
    {
        path: 'contact',
        component: ContactComponent,
        data: { animation: 'ContactPage' },
    },
    {
        path: 'interest',
        component: InterestPageComponent,
        data: { animation: 'InterestPage' },
    },
    {
        path: 'terms',
        component: TermsComponent,
        data: { animation: 'TermsPage' },
    },
    {
        path: 'support',
        component: SupportComponent,
        data: { animation: 'SupportPage' },
    },
    {
        path: 'privacy-policy',
        component: PrivacyPolicyComponent,
        data: { animation: 'PrivacyPage' },
    },
    {
        path: 'category/:slug',
        component: ProductListComponent,
        pathMatch: 'full',
        data: { animation: 'CategoryPage' },
    },
    {
        path: 'search',
        component: ProductListComponent,
        data: { animation: 'SearchPage' },
    },
    {
        path: 'product/:slug',
        component: ProductDetailComponent,
        data: { animation: 'ProductPage' },
        runGuardsAndResolvers: 'paramsOrQueryParamsChange',
    },
    {
        path: 'account',
        loadChildren: () => import('./account/account.module').then(m => m.AccountModule),
        data: { animation: 'AccountPage' },
    },
    {
        path: '**',
        component: PageStateComponent,
        data: { animation: 'NotFoundPage' },
    },
];
