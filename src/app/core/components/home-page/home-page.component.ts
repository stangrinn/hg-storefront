import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';

import { GetCollectionsQuery, GetCollectionsQueryVariables, SortOrder } from '../../../common/generated-types';
import { GET_COLLECTIONS } from '../../../common/graphql/documents.graphql';
import { DataService } from '../../providers/data/data.service';
import { arrayToTree } from '../collections-menu/array-to-tree';
import { HERO_PROMPTS } from './hero-prompts';

interface HomeMoment {
    title: string;
    subtitle: string;
    description: string;
    image: string;
}

interface HomeFaq {
    numeral: string;
    question: string;
    answer: string;
}

interface ComparisonRow {
    staticTitle: string;
    aliveTitle: string;
    staticImage: string;
    aliveImage?: string;
    aliveVideo?: string;
    mobileSubtitle?: string;
}

@Component({
    selector: 'hgart-home-page',
    templateUrl: './home-page.component.html',
    styleUrls: ['./home-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePageComponent implements OnInit {
    readonly heroPrompts = HERO_PROMPTS;


    readonly moments: HomeMoment[] = [
        {
            title: "Creative Studio Focus",
            subtitle: "Art that keeps your ideas moving",
            description: "Blueprints on the table, a quiet loft, and a painting that never quite sits still. Between sketches and client calls, lifting your phone to watch the piece answer back becomes a small ritual that clears your head.",
            image: "assets/home/carousel-space-1.png"
        },
        {
            title: "Quiet Evenings By The Fire",
            subtitle: "When everything slows down",
            description: "Wine poured, the fire crackling, a golden figure glowing above the mantel. As the room dims, the artwork catches the light and shifts with it—a small moment of magic neither of you says out loud.",
            image: "assets/home/carousel-space-2.png"
        },
        {
            title: "Personal Library Retreat",
            subtitle: "A page-turner on the wall, too",
            description: "Tucked between floor-to-ceiling shelves, a glass of wine within reach, the painting watches over the room like it belongs there. Glance up between chapters and something in it has quietly changed.",
            image: "assets/home/carousel-space-3.png"
        },
        {
            title: "Everyday Home Moments",
            subtitle: "Art that just fits your day",
            description: "You’re making coffee, cutting lemons, half-reading a magazine—and the art on the wall shifts with you. It’s not a “setup,” it’s just there, like morning light, changing the feel of the space without asking for attention.",
            image: "assets/home/carousel-space-4.png"
        },
        {
            title: "Friends Hanging Out",
            subtitle: "Something everyone notices, without trying too hard",
            description: "Everyone’s dressed up, glasses in hand, ready to head out—and someone stops mid-sentence: “wait, did that just move?” It becomes part of the night before you’ve even left the room.",
            image: "assets/home/carousel-space-5.png"
        },
        {
            title: "Gallery Opening Night",
            subtitle: "Your piece, the center of attention",
            description: "Among the crowd at an opening, phones lift toward the wall as the painting comes alive for a second take. What started as a private ritual at home now draws a room full of strangers in.",
            image: "assets/home/carousel-space-6.png"
        }
    ];

    activeMomentIndex = 0;

    momentDragging = false;
    momentDragOffset = 0;
    private momentPointer: { id: number; x: number; y: number } | null = null;

    selectMoment(index: number): void {
        this.activeMomentIndex = Math.max(0, Math.min(this.moments.length - 1, index));
        this.momentDragOffset = 0;
    }

    shiftMoment(direction: number): void {
        this.selectMoment(this.activeMomentIndex + direction);
    }

    startMomentSwipe(event: PointerEvent): void {
        if (event.pointerType === 'mouse' || !event.isPrimary) {
            return;
        }
        this.momentPointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    }

    moveMomentSwipe(event: PointerEvent): void {
        if (!this.momentPointer || event.pointerId !== this.momentPointer.id) {
            return;
        }
        const offset = event.clientX - this.momentPointer.x;
        const verticalOffset = event.clientY - this.momentPointer.y;
        if (!this.momentDragging && Math.abs(offset) > 8 && Math.abs(offset) > Math.abs(verticalOffset)) {
            this.momentDragging = true;
        }
        if (this.momentDragging) {
            const atEdge = (this.activeMomentIndex === 0 && offset > 0) ||
                (this.activeMomentIndex === this.moments.length - 1 && offset < 0);
            this.momentDragOffset = offset * (atEdge ? 0.25 : 1);
        }
    }

    endMomentSwipe(event: PointerEvent, cancelled = false): void {
        if (!this.momentPointer || event.pointerId !== this.momentPointer.id) {
            return;
        }
        const offset = this.momentDragOffset;
        this.momentPointer = null;
        this.momentDragging = false;
        this.momentDragOffset = 0;
        if (!cancelled && Math.abs(offset) >= 48) {
            this.shiftMoment(offset < 0 ? 1 : -1);
        }
    }

    readonly comparisonRows: ComparisonRow[] = [
        { staticTitle: 'Static', aliveTitle: 'Alive', staticImage: 'assets/home/comparison-static-1.jpeg', aliveImage: 'assets/home/comparison-alive-1.png', aliveVideo: 'assets/home/evolution-alive.mp4' },
        { staticTitle: 'One moment', aliveTitle: 'Ever-changing', mobileSubtitle: 'Infinite variations.', staticImage: 'assets/home/comparison-static-2.jpeg', aliveImage: 'assets/home/comparison-alive-2.png', aliveVideo: 'assets/home/evolution-ever.mp4' },
        { staticTitle: 'Observed', aliveTitle: 'Experienced', mobileSubtitle: 'Full immersion.', staticImage: 'assets/home/comparison-static-3.jpeg', aliveImage: 'assets/home/comparison-alive-3.png', aliveVideo: 'assets/home/evolution-exp.mp4' },
        { staticTitle: 'Easily replicated', aliveTitle: 'Ownership system', staticImage: 'assets/home/comparison-static-4.jpeg' },
    ];

    readonly faqs: HomeFaq[] = [
        {
            numeral: 'I',
            question: 'How do I buy an artwork?',
            answer: 'Tap Register your interest on the artwork you love and choose the size. Helena will reply personally within 48 hours with the price, availability and delivery time. No payment is taken on the site.',
        },
        {
            numeral: 'II',
            question: 'How does the artwork come alive?',
            answer: 'Download the free HG Art app for iPhone (iOS 14 or later) and point your camera at the artwork. In a second the painting starts to move and tell its story, with sound.',
        },
        {
            numeral: 'III',
            question: 'What is it printed on?',
            answer: 'Gallery-quality archival giclée: Between Skins on 325gsm 100% cotton Baryta paper, all other collections on 390gsm matte canvas. Pigment inks are rated to last over 100 years.',
        },
        {
            numeral: 'IV',
            question: 'Does it come framed?',
            answer: 'Every artwork arrives ready to hang: canvases are stretched on a wooden frame, paper works are framed. This keeps the surface perfectly flat, so the artwork comes alive correctly in the app.',
        },
        {
            numeral: 'V',
            question: 'Is it a limited edition?',
            answer: 'Yes. Each artwork is limited to 9 numbered pieces — 3 in each size — with a certificate signed by Helena.',
        },
        {
            numeral: 'VI',
            question: 'Do you ship internationally?',
            answer: 'Yes, from Cyprus to most countries, except those under EU sanctions. Every piece arrives ready to hang.',
        },
    ];

    primaryCollection$: Observable<GetCollectionsQuery['collections']['items'][0] | undefined>;

    constructor(private dataService: DataService) {
    }

    ngOnInit(): void {
        this.primaryCollection$ = this.dataService.query<GetCollectionsQuery, GetCollectionsQueryVariables>(GET_COLLECTIONS, {
            options: {
                take: 50,
                sort: {
                    name: SortOrder.ASC,
                },
            },
        }).pipe(
            map(({ collections }) => arrayToTree(collections.items).children[0]),
            shareReplay(1)
        );
    }
}
