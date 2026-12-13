
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, HostListener, Inject, OnDestroy, OnInit, PLATFORM_ID, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, combineLatest, of, Subscription } from 'rxjs';
import { catchError, filter, map, switchMap, take, withLatestFrom } from 'rxjs/operators';

import {
    GetProductDetailQuery,
    GetProductDetailQueryVariables,
    SearchCollectionProductsQuery,
    SearchCollectionProductsQueryVariables,
    SearchProductsQuery,
    SearchProductsQueryVariables,
    RegisterPreOrderMutation,
    RegisterPreOrderMutationVariables
} from '../../../common/generated-types';
import { notNullOrUndefined } from '../../../common/utils/not-null-or-undefined';
import { FavouriteItem, FavouritesService } from '../../providers/favourites/favourites.service';
import { DataService } from '../../providers/data/data.service';
import { PageLoadState, PageResponseService } from '../../providers/page-response.service';
import { StateService } from '../../providers/state/state.service';

import { SEARCH_PRODUCTS } from '../product-list/product-list.graphql';
import { GET_PRODUCT_DETAIL, SEARCH_COLLECTION_PRODUCTS } from './product-detail.graphql';
import { InterestFormComponent, InterestFormValue } from '../interest-form/interest-form.component';
import { REGISTER_PREORDER } from './preorder.graphql';
import { interestEmailTheme } from '../../interest-email-theme';
import { InterestResultComponent } from '../interest-result/interest-result.component';

type Variant = NonNullable<GetProductDetailQuery['product']>['variants'][number];
type Collection = NonNullable<GetProductDetailQuery['product']>['collections'][number];

/** A single row of the "Specifications" block (dimensions, medium, year, shipping). */
interface SpecRow {
    label: string;
    value: string;
}

type ProductLoadResult =
    | { state: 'ready'; product: NonNullable<GetProductDetailQuery['product']> }
    | { state: 'not-found' | 'error' };

@Component({
    selector: 'hgart-product-detail',
    templateUrl: './product-detail.component.html',
    styleUrls: ['./product-detail.component.scss', './product-detail.mobile.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetailComponent implements OnInit, OnDestroy {

    product: GetProductDetailQuery['product'];
    pageState: PageLoadState = 'loading';
    private reload = new BehaviorSubject<void>(undefined);
    
    selectedVariant: Variant;
    variantOptionsOpen = false;
    activeVariantIndex = 0;
    private variantTypeahead = '';
    private variantTypeaheadAt = 0;
    breadcrumbs: Collection['breadcrumbs'] | null = null;

    @ViewChild('variantSelector') private variantSelector?: ElementRef<HTMLElement>;

    @ViewChildren('variantOption') private variantOptions: QueryList<ElementRef<HTMLElement>>;

    /** The product's most relevant collection (see {@link getMostRelevantCollection}); its `name` is shown on the page. */
    activeCollection: Collection | null = null;

    /** Video source URL for gallery hover effect */
    videoSource: string | null = null;
    
    /** Whether the in-page interest form replaces the artwork view */
    isInterestFormOpen = false;

    /** Form submission state */
    isSubmitting = false;

    hasSubmittedInterest = false;

    @ViewChild('interestResult', { static: true }) private interestResult: InterestResultComponent;

    @ViewChild(InterestFormComponent) private interestForm?: InterestFormComponent;

    /** URL from which user navigated to this page */
    private referrerUrl: string | null = null;

    @ViewChild('relatedRow')
    private relatedRow?: ElementRef<HTMLElement>;

    /** Other artworks from the same collection */
    relatedProducts: SearchProductsQuery['search']['items'] = [];

    private readonly sub = new Subscription();

    constructor(private dataService: DataService,
        private favourites: FavouritesService,
        private stateService: StateService,
        private route: ActivatedRoute,
        private router: Router,
        private cDRef: ChangeDetectorRef,
        private pageResponse: PageResponseService,
        @Inject(DOCUMENT) private document: Document,
        @Inject(PLATFORM_ID) private platformId: object) {
    }

    ngOnInit() {
        const lastCollectionSlug$ = this.stateService.select(state => state.lastCollectionSlug);

        const productSlug$ = this.route.paramMap.pipe(
            map(paramMap => paramMap.get('slug')),
            filter(notNullOrUndefined),
        );

        this.sub.add(combineLatest([productSlug$, this.reload]).pipe(
            switchMap(([slug]) => {
                this.pageState = 'loading';
                this.product = undefined;
                this.isInterestFormOpen = false;
                this.variantOptionsOpen = false;
                this.hasSubmittedInterest = false;
                this.isSubmitting = false;
                this.relatedProducts = [];
                this.cDRef.markForCheck();

                return this.dataService.query<GetProductDetailQuery, GetProductDetailQueryVariables>(GET_PRODUCT_DETAIL, {
                    slug,
                }).pipe(
                    map((data): ProductLoadResult => data.product
                        ? { state: 'ready', product: data.product }
                        : { state: 'not-found' }),
                    catchError(() => of<ProductLoadResult>({ state: 'error' })),
                );
            }),
            withLatestFrom(lastCollectionSlug$, this.stateService.select(state => state.productPageReferrer)),
        ).subscribe(([result, lastCollectionSlug, savedReferrer]) => {
            this.pageState = result.state;
            this.pageResponse.setStatus(result.state === 'not-found' ? 404 : result.state === 'error' ? 503 : 200);
            if (result.state !== 'ready') {
                this.cDRef.markForCheck();
                return;
            }
            const product = result.product;
            this.product = product;

            this.selectedVariant = product.variants[0];

            // Use saved referrer from Router tracking or fallback to collection
            if (savedReferrer) {
                this.referrerUrl = savedReferrer || '/';
                // console.log('✓ Using saved referrer from Router');
            } else {
                this.referrerUrl = `/category/${product.collections[0]?.slug}`;
                // console.log('✓ Using fallback (collection page)');
            }

            
            this.videoSource = this.extractVideoSource(product);

            const collection = this.getMostRelevantCollection(product.collections, lastCollectionSlug);

            this.activeCollection = collection ?? null;
            this.breadcrumbs = collection ? collection.breadcrumbs : [];

            this.loadRelatedProducts(product.id, collection?.id);

            this.openInterestFromQuery();

            this.cDRef.markForCheck();
        }));

        this.sub.add(this.route.queryParamMap.pipe(
            filter(params => params.has('interest') && !!this.product),
        ).subscribe(() => {
            this.openInterestFromQuery();
            this.cDRef.markForCheck();
        }));

    }

    retryLoad(): void {
        this.reload.next();
    }

    toggleVariantOptions(): void {
        if (this.variantOptionsOpen) {
            this.variantOptionsOpen = false;
            return;
        }

        this.openVariantOptions();
    }

    private openVariantOptions(): void {
        this.activeVariantIndex = Math.max(0, this.product?.variants.indexOf(this.selectedVariant) ?? 0);
        this.variantTypeahead = '';
        this.variantOptionsOpen = true;
    }

    selectVariant(variant: Variant): void {
        this.selectedVariant = variant;
        this.variantOptionsOpen = false;
    }

    onVariantKeydown(event: KeyboardEvent): void {
        const variants = this.product?.variants;
        if (!variants?.length) {
            return;
        }

        if (event.key === 'Tab') {
            this.variantOptionsOpen = false;
            return;
        }

        if (event.key === 'Escape') {
            if (this.variantOptionsOpen) {
                event.preventDefault();
                event.stopPropagation();
                this.variantOptionsOpen = false;
            }
            return;
        }

        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            if (this.variantOptionsOpen) {
                this.selectVariant(variants[this.activeVariantIndex]);
            } else {
                this.openVariantOptions();
            }
            return;
        }

        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (!this.variantOptionsOpen) {
                this.openVariantOptions();
            } else {
                const delta = event.key === 'ArrowDown' ? 1 : -1;
                this.activeVariantIndex = Math.max(0, Math.min(variants.length - 1, this.activeVariantIndex + delta));
                this.scrollActiveVariantIntoView();
            }
            return;
        }

        if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            if (!this.variantOptionsOpen) {
                this.openVariantOptions();
            }
            this.activeVariantIndex = event.key === 'Home' ? 0 : variants.length - 1;
            this.scrollActiveVariantIntoView();
            return;
        }

        if (event.key.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey) {
            event.preventDefault();
            if (!this.variantOptionsOpen) {
                this.openVariantOptions();
            }
            const now = Date.now();
            this.variantTypeahead = (now - this.variantTypeaheadAt > 700 ? '' : this.variantTypeahead) + event.key.toLocaleLowerCase();
            this.variantTypeaheadAt = now;
            const index = variants.findIndex(variant => variant.name.toLocaleLowerCase().startsWith(this.variantTypeahead));
            if (index !== -1) {
                this.activeVariantIndex = index;
                this.scrollActiveVariantIntoView();
            }
        }
    }

    private scrollActiveVariantIntoView(): void {
        this.cDRef.detectChanges();
        this.variantOptions.get(this.activeVariantIndex)?.nativeElement.scrollIntoView({ block: 'nearest' });
    }

    onVariantFocusOut(event: FocusEvent): void {
        if (event.relatedTarget instanceof Node && !this.variantSelector?.nativeElement.contains(event.relatedTarget)) {
            this.variantOptionsOpen = false;
        }
    }

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent): void {
        if (this.variantOptionsOpen && event.target instanceof Node && !this.variantSelector?.nativeElement.contains(event.target)) {
            this.variantOptionsOpen = false;
            this.cDRef.markForCheck();
        }
    }

    /** Item stored in the guest favourites for the current artwork. */
    get favouriteItem(): FavouriteItem | null {
        if (!this.product) {
            return null;
        }

        return {
            id: this.product.id,
            slug: this.product.slug,
            name: this.product.name,
            image: this.product.featuredAsset?.preview ?? null,
            collection: this.collectionName,
        };
    }

    get collectionName(): string {
        return this.activeCollection?.name ?? '';
    }

    trackByProductId(index: number, item: SearchProductsQuery['search']['items'][number]) {
        return item.productId;
    }

    scrollRelated(direction: 1 | -1): void {
        const row = this.relatedRow?.nativeElement;
        if (row) {
            row.scrollBy({ left: direction * row.clientWidth * 0.8, behavior: 'smooth' });
        }
    }

    private loadRelatedProducts(productId: string, collectionId?: string): void {
        this.relatedProducts = [];
        if (!collectionId) {
            return;
        }
        this.dataService.query<SearchProductsQuery, SearchProductsQueryVariables>(SEARCH_PRODUCTS, {
            input: { collectionId, groupByProduct: true, take: 12 },
        }).pipe(take(1)).subscribe(data => {
            this.relatedProducts = data.search.items.filter(item => item.productId !== productId);
            this.cDRef.markForCheck();
        });
    }

    /**
     * Navigates to the next or previous product in the collection.
     * If collection products are not loaded, fetches them first.
     * @param next - If true, navigates to the next product; if false, to the previous one
     */
    nextOrPreviousProduct(next: boolean): void {
        this.stateService.select(state => state.collectionProductSlugs)
            .pipe(
                take(1),
                
                switchMap(() => {
                    //load products from the product's collection
                    const collection = this.getMostRelevantCollection(
                        this.product?.collections || [],
                        null
                    );
                    if (!collection) return of([]);
                    // Fetch collection products
                    return this.dataService.query<SearchCollectionProductsQuery, SearchCollectionProductsQueryVariables>(
                        SEARCH_COLLECTION_PRODUCTS,
                        { collectionId: collection.id }
                    ).pipe(
                        map(data => {
                            const productSlugs = data.search.items.map(item => item.slug);
                            // Save to state for future navigation
                            this.stateService.setState('collectionProductSlugs', productSlugs);
                            return productSlugs;
                        })
                    );
                }),
                
                filter(slugs => slugs.length > 0),

                map(slugs => this.getTargetSlug(slugs, next)),

                filter(notNullOrUndefined),
            )
            .subscribe(targetSlug => {
                console.log(`Navigating to ${next ? 'next' : 'previous'} product:`, targetSlug);
                
                this.router.navigate(['/product', targetSlug]);
                
                this.cDRef.markForCheck();
            });
    }
    
    /**
     * Navigates back to the page from which user came.
     * Falls back to the last collection or home page if referrer is unavailable.
     */
    closeProductDetails(): void {
        console.log('Closing product details, navigating to referrerUrl:', this.referrerUrl);
        
        // Clear saved referrer when leaving product pages
        this.stateService.setState('productPageReferrer', null);
        
        this.referrerUrl && this.router.navigateByUrl(this.referrerUrl);
    }

    /**
     * Checks if the URL is internal (same origin).
     * @param url - URL to check
     * @returns True if URL is internal
     */
    private isInternalUrl(url: string): boolean {
        try {
            const parsedUrl = new URL(url, window.location.origin);
            return parsedUrl.origin === window.location.origin;
        } catch {
            // If URL parsing fails, assume it's a relative path (internal)
            return true;
        }
    }

    /**
     * Calculates the target slug based on current position and direction.
     * @param slugs - Array of product slugs
     * @param next - If true, get next slug; if false, get previous
     * @returns Target slug or null
     */
    private getTargetSlug(slugs: string[], next: boolean): string | null {
        const currentSlug = this.product?.slug;
        if (!currentSlug) {
            return null;
        }

        const currentIndex = slugs.indexOf(currentSlug);

        if (currentIndex === -1) {
            return null;
        }

        const targetIndex = next ? currentIndex + 1 : currentIndex - 1;

        // Wrap around: if at the end, go to the beginning and vice versa
        if (targetIndex < 0) {
            return slugs[slugs.length - 1];
        }

        if (targetIndex >= slugs.length) {
            return slugs[0];
        }

        return slugs[targetIndex];
    }

    /**
     * If there is a collection matching the `lastCollectionId`, return that. Otherwise return the collection
     * with the longest `breadcrumbs` array, which corresponds to the most specific collection.
     */
    private getMostRelevantCollection(collections: Collection[], lastCollectionSlug: string | null) {
        const lastCollection = collections.find(c => c.slug === lastCollectionSlug);
        if (lastCollection) {
            return lastCollection;
        }
        return collections.slice().sort((a, b) => {
            if (a.breadcrumbs.length < b.breadcrumbs.length) {
                return 1;
            }
            if (a.breadcrumbs.length > b.breadcrumbs.length) {
                return -1;
            }
            return 0;
        })[0];
    }

    /** Rows for the "Specifications" block (dimensions, medium, year, shipping); empty values are omitted. */
    get specRows(): SpecRow[] {
        const cf = this.product?.customFields;
        if (!cf) {
            return [];
        }

        return (
            [
                { label: 'Dimensions', value: cf.dimensions },
                { label: 'Technique', value: cf.medium },
                { label: 'Year', value: cf.year },
                { label: 'Shipping', value: cf.shipping },
            ] as { label: string; value: string | null | undefined }[]
        ).filter((row): row is SpecRow => !!row.value);
    }

    private extractVideoSource(product: GetProductDetailQuery['product']): string | null {
        if (!product || !isPlatformBrowser(this.platformId)) {
            return null;
        }

        const mobile = this.document.defaultView?.matchMedia('(max-width: 1023px)').matches;
        const source = (mobile ? product.customFields?.assetVideoMobile?.source : null)
            || product.customFields?.assetVideoFull?.source
            || product.variants[0]?.featuredAsset?.source;

        if (source && this.isVideoFile(source)) {
            return source;
        }

        return null;
    }

    /**
     * Checks if the source URL points to a video file.
     * @param source - Asset source URL
     * @returns True if the source is a video file
     */
    private isVideoFile(source: string): boolean {
        const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov'];
        const lowerSource = source.toLowerCase();
        return videoExtensions.some(ext => lowerSource.includes(ext));
    }

    /** Opens the interest form when arriving from the Saved drawer (?interest=1). */
    private openInterestFromQuery(): void {
        if (!this.route.snapshot.queryParamMap.has('interest') || this.isInterestFormOpen) {
            return;
        }

        this.openInterestForm();
        this.router.navigate([], { queryParams: { interest: null }, queryParamsHandling: 'merge', replaceUrl: true });
    }

    /** Opens the in-page interest form. */
    openInterestForm(): void {
        this.variantOptionsOpen = false;
        this.isInterestFormOpen = true;

        if (isPlatformBrowser(this.platformId)) {
            window.scrollTo({ top: 0 });
        }

        this.cDRef.markForCheck();
    }

    /** Returns to the artwork view and resets the form. */
    closeInterestForm(): void {
        this.isInterestFormOpen = false;

        if (isPlatformBrowser(this.platformId)) {
            window.scrollTo({ top: 0 });
        }

        this.cDRef.markForCheck();
    }

    /** Sends the interest request for this artwork. */
    submitPreorder(value: InterestFormValue): void {
        if (this.isSubmitting || this.hasSubmittedInterest || !this.product) {
            return;
        }

        this.isSubmitting = true;
        const productId = this.product.id;

        this.sub.add(this.dataService.mutate<RegisterPreOrderMutation, RegisterPreOrderMutationVariables>(REGISTER_PREORDER, {
            productId: this.product.id,
            variantId: this.selectedVariant?.id,
            customerName: value.name,
            customerEmail: value.email,
            comment: value.details || undefined,
            emailTheme: interestEmailTheme(this.document),
        }).pipe(take(1)).subscribe({
            next: result => {
                if (this.product?.id !== productId) {
                    return;
                }

                this.isSubmitting = false;
                this.hasSubmittedInterest = result?.registerPreOrder?.success === true;
                if (this.hasSubmittedInterest) {
                    this.interestForm?.reset();
                    this.favourites.remove(this.product.slug);
                }

                this.cDRef.detectChanges();
                this.interestResult.show(this.hasSubmittedInterest, this.hasSubmittedInterest
                    ? 'Thank you for your interest. Your enquiry has been registered. Helena will be in touch personally. If you do not receive your confirmation email, please check your spam folder.'
                    : 'Your interest could not be registered. Please check your details and try again later.');
            },
            error: () => {
                if (this.product?.id !== productId) {
                    return;
                }

                this.isSubmitting = false;
                this.cDRef.detectChanges();
                this.interestResult.show(false, 'We could not confirm your interest registration. Your details have been kept. Please check your email before retrying, or contact the studio.');
            }
        }));
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
        // Preserve productPageReferrer in shared state for next/previous artwork navigation.
        this.referrerUrl = null;
    }

}
