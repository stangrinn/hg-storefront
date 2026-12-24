import { Location } from '@angular/common';
import { Component } from '@angular/core';

interface TermsSection {
    title: string;
    text: string;
}

@Component({
    selector: 'hgart-terms',
    templateUrl: './terms.component.html',
    styleUrls: ['../privacy-policy/privacy-policy.component.scss'],
})
export class TermsComponent {
    readonly sections: TermsSection[] = [
        {
            title: '1. About',
            text: 'These terms apply to artworks offered on helenagrinshpun.art by Helena Grinshpun.',
        },
        {
            title: '2. Register interest',
            text: 'Registering interest is not a purchase and does not commit you to anything. Helena replies personally with the price, availability and delivery time. An order is confirmed only when you both agree and payment is received.',
        },
        {
            title: '3. Prices and payment',
            text: 'Prices are in euros (EUR) and do not include delivery, import duties or local taxes. Payment details are sent with your order confirmation.',
        },
        {
            title: '4. Limited editions',
            text: 'Each artwork is limited to 9 numbered pieces, 3 in each size. Every piece comes with a numbered certificate of authenticity signed by Helena. The edition is never reprinted.',
        },
        {
            title: '5. Production and delivery',
            text: 'Each piece is printed and finished to order within 21 days and arrives ready to hang. We ship to most countries, except those under EU sanctions. Import duties and local taxes, if any, are paid by the buyer.',
        },
        {
            title: '6. Returns',
            text: 'Every artwork is made especially for you, so returns are not accepted. If it arrives damaged, send a photo within 7 days of delivery and we will replace it.',
        },
        {
            title: '7. Copyright',
            text: 'Buying an artwork gives you ownership of the physical piece. The image, the animation and all rights to them remain with Helena Grinshpun. You may not copy, print or share the artwork or its animation commercially.',
        },
        {
            title: '8. The HG Art app',
            text: 'The app is free and made to work with HG Art originals. We will do our best to keep it working, but cannot guarantee it on every device or forever.',
        },
        {
            title: '9. Law',
            text: 'These terms are governed by the laws of Israel.',
        },
        {
            title: '10. Contact',
            text: 'hello@helenagrinshpun.art',
        },
    ];

    constructor(private location: Location) {
    }

    goBack(): void {
        this.location.back();
    }
}
