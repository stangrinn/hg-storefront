import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, Inject, Input, OnChanges, OnInit, PLATFORM_ID, SimpleChanges, ViewChild } from '@angular/core';
import { AssetFragment } from '../../../common/generated-types';
import { isPlatformBrowser } from '@angular/common';
import { FavouriteItem } from '../../providers/favourites/favourites.service';
import { GalleryViewerItem } from '../gallery-viewer/gallery-viewer.component';

export type AssetWithDimensions = Pick<AssetFragment, 'id' | 'preview' | 'width' | 'height'>;

@Component({
    selector: 'hgart-asset-gallery',
    templateUrl: './asset-gallery.component.html',
    styleUrls: ['./asset-gallery.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssetGalleryComponent implements OnInit, OnChanges, AfterViewInit {
    @Input() assets?: AssetWithDimensions[] = [];
    @Input() selectedAssetId: string;

    /** Video source URL for hover effect on first image */
    @Input() videoSource?: string | null = null;

    /** Wall label data for the fullscreen viewer. */
    @Input() title = '';
    @Input() year?: string | null;
    @Input() technique?: string | null;
    @Input() size?: string | null;
    @Input() favourite: FavouriteItem | null = null;

    @ViewChild('mainPreview', { static: false })
    featuredAssetLoaded = false;
    private mainPreview: ElementRef<HTMLImageElement>;

    @ViewChild('videoPlayer', { static: false })
    videoPlayer: ElementRef<HTMLVideoElement>;

    @ViewChild('mainImage', { static: false })
    mainImage?: ElementRef<HTMLImageElement>;

    selectedAsset?: AssetWithDimensions;

    get ratio(): number {
        const { width, height } = this.selectedAsset ?? {};
        return typeof width === 'number' && typeof height === 'number' && width > 0 && height > 0 ? width / height : 4 / 5;
    }

    /** Fullscreen viewer state */
    viewerOpen = false;
    viewerIndex = 0;

    /** Controls video visibility on hover */
    isVideoVisible = false;

    videoEnded = false;
    videoDuration: number | null = null;

    /** Track if video was loaded at least once for caching */
    private videoLoadedOnce = false;

    private playAttempt = 0;

    /** Track muted state of video */
    isMuted = true;

    constructor(
        @Inject(PLATFORM_ID) private platformId: object,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit() {
        this.selectImage(this.selectedAssetId);
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes.videoSource && !changes.videoSource.firstChange) {
            this.stopVideo();
            this.videoEnded = false;
            this.videoLoadedOnce = false;
            this.videoDuration = null;
        }
        // `favourite` is a fresh object on every parent check; it must not reset the chosen thumbnail.
        if (!changes.assets && !changes.selectedAssetId) {
            return;
        }
        this.viewerItems = (this.assets ?? []).map(asset => ({ id: asset.id, src: asset.preview, width: asset.width, height: asset.height }));
        if (this.assets) {
            this.selectImage(this.selectedAssetId);
        }
    }

    ngAfterViewInit() {
        // Preload video for faster playback
        this.preloadVideo();
    }

    onLoad() {
        this.featuredAssetLoaded = true;
    }

    selectImage(assetId: string) {
        const previousId = this.selectedAsset?.id;
        if (assetId !== null) {
            this.selectedAsset = this.assets?.find(a => a.id === assetId);
        } else {
            this.selectedAsset = this.assets?.[0];
        }
        if (previousId !== this.selectedAsset?.id) {
            this.stopVideo();
            this.videoEnded = false;
        }
    }

    viewerItems: GalleryViewerItem[] = [];

    /** Rect of the on-page painting for the viewer's fly-in / fly-back. */
    readonly originRect = (): DOMRect | null => this.mainImage?.nativeElement.getBoundingClientRect() ?? null;

    openImage(assetId: string) {
        if (!this.assets || !isPlatformBrowser(this.platformId)) {
            return;
        }
        this.viewerIndex = Math.max(0, this.assets.findIndex(a => a.id === assetId));
        this.stopVideo();
        this.viewerOpen = true;
        this.cdr.markForCheck();
    }

    onViewerIndexChange(index: number) {
        this.viewerIndex = index;
        const asset = this.assets?.[index];
        if (asset) {
            this.selectImage(asset.id);
        }
        this.cdr.markForCheck();
    }

    onViewerClosed() {
        this.viewerOpen = false;
        this.cdr.markForCheck();
        this.mainImage?.nativeElement.focus({ preventScroll: true });
    }

    /**
     * Checks if the currently selected asset is the first one in the gallery.
     * @returns True if first asset is selected
     */
    isFirstAssetSelected(): boolean {
        if (!this.assets?.length || !this.selectedAsset) {
            return false;
        }
        return this.assets[0].id === this.selectedAsset.id;
    }

    /**
     * Checks if video hover effect should be enabled.
     * Only enabled for first image when video source is provided.
     * @returns True if video hover is available
     */
    hasVideoHover(): boolean {
        return !!this.videoSource && this.isFirstAssetSelected();
    }

    /**
     * Preloads video for faster playback on hover.
     * Uses intelligent loading strategy:
     * - Metadata loads automatically from the template's `preload="metadata"` attribute
     * - Full video loads on first interaction or after a delay
     */
    private preloadVideo(): void {
        if (!isPlatformBrowser(this.platformId) || !this.videoPlayer?.nativeElement || !this.videoSource) {
            return;
        }

        const video = this.videoPlayer.nativeElement;

        // The template already sets `preload="metadata"` on the <video>, which makes the browser
        // start fetching metadata as soon as the element (with its `src`) is attached to the DOM.
        // Calling `video.load()` here again — with the same `src`/`preload` — would only abort that
        // in-flight request and restart it from scratch, doubling the network transfer for nothing.

        // Preload full video after component is visible and user is likely to interact
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !this.videoLoadedOnce) {
                        // User can see the component, preload full video
                        setTimeout(() => {
                            if (video && !this.videoLoadedOnce) {
                                video.preload = 'auto';
                                video.load();
                                this.videoLoadedOnce = true;
                            }
                        }, 500); // Small delay to prioritize other content
                        observer.disconnect();
                    }
                });
            }, { threshold: 0.5 });

            observer.observe(this.mainPreview?.nativeElement || video);
        } else {
            // Fallback for browsers without IntersectionObserver
            setTimeout(() => {
                if (video && !this.videoLoadedOnce) {
                    video.preload = 'auto';
                    video.load();
                    this.videoLoadedOnce = true;
                }
            }, 1000);
        }
    }

    /**
     * Shows and plays video on mouse enter (only for first image).
     */
    onMouseEnter(): void {
        if (!isPlatformBrowser(this.platformId) || !window.matchMedia('(hover: hover)').matches ||
            !this.hasVideoHover() || this.videoEnded || this.viewerOpen) return;

        this.playVideo();
    }

    playVideo(): void {
        if (!this.hasVideoHover() || !this.videoPlayer?.nativeElement) return;

        const video = this.videoPlayer.nativeElement;
        const wasEnded = this.videoEnded;
        const attempt = ++this.playAttempt;

        if (!this.videoLoadedOnce) {
            video.preload = 'auto';
            video.load();
            this.videoLoadedOnce = true;
        }

        this.isVideoVisible = true;
        this.videoEnded = false;
        video.currentTime = 0;
        video.muted = this.isMuted;
        video.play().catch(error => {
            if (attempt !== this.playAttempt) return;
            this.isVideoVisible = false;
            this.videoEnded = wasEnded;
            console.error('Unable to play artwork video', error);
            this.cdr.markForCheck();
        });
        this.cdr.markForCheck();
    }

    onVideoEnded(): void {
        this.videoEnded = true;
        this.cdr.markForCheck();
    }

    /**
     * Hides video and stops playback on mouse leave.
     */
    onMouseLeave(): void {
        if (!isPlatformBrowser(this.platformId) || !window.matchMedia('(hover: hover)').matches || this.videoEnded) return;
        this.stopVideo();
    }

    private stopVideo(): void {
        this.playAttempt++;
        this.isVideoVisible = false;
        this.cdr.markForCheck();
        this.videoPlayer?.nativeElement.pause();
    }

    onViewerVideoEndedChange(ended: boolean): void {
        this.videoEnded = ended;
        this.isVideoVisible = false;
        this.cdr.markForCheck();
    }

    /**
     * Toggles the video sound; the choice persists while the page is open.
     */
    toggleMute(): void {
        if (this.videoPlayer?.nativeElement) {
            this.isMuted = !this.isMuted;
            this.videoPlayer.nativeElement.muted = this.isMuted;
            this.cdr.markForCheck();
        }
    }
}
