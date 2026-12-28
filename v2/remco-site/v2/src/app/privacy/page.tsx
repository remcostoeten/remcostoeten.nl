import type { Metadata } from 'next'

import { RecordingChoice } from '@/core/components/analytics/components/recording-choice'
import type { LegalCopy } from '@/core/components/legal/legal-document'
import {
    LegalPage,
    readLegalLanguage,
    type LegalSearchParams
} from '@/core/components/legal/legal-page'
import { pageSEO } from '@/core/seo/metadata'

type Props = {
    searchParams: LegalSearchParams
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
    const language = await readLegalLanguage(searchParams)
    return pageSEO({
        title: 'Privacy policy',
        description:
            'What remcostoeten.com processes when you visit: cookieless visit statistics, session recordings you allow, hosting logs, browser storage for the tools and a few third-party map and media services. Available in English and Dutch.',
        path: language === 'nl' ? '/privacy?lang=nl' : '/privacy',
        languages: { en: '/privacy', nl: '/privacy?lang=nl', 'x-default': '/privacy' }
    })
}

const EMAIL = 'stoetenremco [dot] rs [at] gmail [dot] com'

const en: LegalCopy = {
    path: '/privacy',
    title: 'Privacy policy',
    updatedLabel: 'Updated',
    updated: 'December 28, 2026',
    lead: 'This site has no accounts, no contact form and no cookies. It counts visits with Spoar, my own self-hosted analytics. This page lists what is processed when you visit remcostoeten.com, and by whom.',
    related: {
        href: '/terms',
        label: 'Terms of service',
        lead: 'The terms for using this site and reusing its content.'
    },
    sections: [
        {
            title: 'Hosting',
            blocks: [
                {
                    paragraphs: [
                        'Cloudflare hosts the site. To deliver pages and block abuse, Cloudflare processes your IP address, browser headers and the pages you request. I do not use this data to build profiles of visitors.'
                    ]
                }
            ]
        },
        {
            title: 'Visit statistics',
            blocks: [
                {
                    paragraphs: [
                        'Spoar records the pages you open, the site you came from, your country and city, your browser and device type, page speed, errors and clicks on outbound links. Your browser keeps a random visitor id in local storage and a session id in session storage, which are sent with these records.',
                        'Your IP address is used to find the location and is stored only as a hash that changes every day. The data is kept in my own database, hosted by Neon, is not used for advertising and is not deleted automatically. If your browser sends Do Not Track or Global Privacy Control, nothing is recorded.'
                    ]
                }
            ]
        },
        {
            title: 'Session recordings',
            blocks: [
                {
                    paragraphs: [
                        'If you choose Allow recording, Spoar records what happens on the pages you visit: clicks, scrolling, pointer movement and the layout, so a visit can be played back. Page text and form fields are replaced with asterisks, and addresses are stored without their query string. Images are not masked, because the recording keeps their address. The file tools are left out.',
                        'Nothing is recorded before you allow it. Recordings are stored with Cloudflare. Only I and people I give access to my statistics can watch them. They are not deleted automatically, so email me if you want yours deleted. Your choice is remembered in your browser.'
                    ],
                    extra: (
                        <RecordingChoice
                            done='Recording is off in this browser, and so are the visit statistics.'
                            label='Stop recording my visits'
                        />
                    )
                }
            ]
        },
        {
            title: 'Favorites',
            blocks: [
                {
                    paragraphs: [
                        'When you favorite a component, the site stores which one, together with a keyed hash of your IP address, so that one connection counts once. The address itself is not stored and only the total is shown. Removing the favorite deletes the record. The records are kept in my database, hosted by Neon.'
                    ]
                }
            ]
        },
        {
            title: 'Stored in your browser',
            blocks: [
                {
                    paragraphs: [
                        'The site stores a few things in your own browser. They never leave your device:'
                    ],
                    list: [
                        'Your light or dark theme choice, in local storage.',
                        'Your language choice on the legal pages, in session storage.',
                        'Input and settings of the tools, such as JSON, text, locations and media files, in local storage or IndexedDB, so your work survives a reload.'
                    ],
                    after: [
                        "Files you open in the tools are processed in your browser and are not uploaded to me. You can clear all of this through your browser's site data settings."
                    ]
                }
            ]
        },
        {
            title: 'Other services your browser contacts',
            blocks: [
                {
                    paragraphs: [
                        'Some parts of the site load content directly from another provider. That provider then sees your IP address and browser headers:'
                    ],
                    list: [
                        'Last.fm image servers: album covers on the home page.',
                        'Esri and OpenStreetMap: map tiles from Esri and place search through OpenStreetMap in the map tools.',
                        'PDOK (Dutch government): address search in the Hemelsbreed tool.',
                        'unpkg: the video engine for the video tools, loaded only when you use them.',
                        'jsDelivr: the text recognition engine and its English language data, loaded only when you copy text from a Kiekje screenshot.'
                    ],
                    after: [
                        "Links to GitHub, LinkedIn, Google Maps and other sites follow those sites' own policies."
                    ]
                }
            ]
        },
        {
            title: 'Your rights',
            blocks: [
                {
                    paragraphs: [
                        "Under the GDPR you can ask what personal data I hold about you and have it corrected or deleted. Apart from Cloudflare's logs, the visit statistics, the recordings and the favorites, none of which ask for your name, I hold none.",
                        EMAIL
                    ]
                }
            ]
        },
        {
            title: 'Contact',
            blocks: [
                {
                    paragraphs: [
                        'You can email me with questions about this policy. I try to reply, but I cannot guarantee a response. You can also contact me on LinkedIn or GitHub.',
                        EMAIL
                    ]
                }
            ]
        }
    ]
}

const nl: LegalCopy = {
    path: '/privacy',
    title: 'Privacyverklaring',
    updatedLabel: 'Bijgewerkt',
    updated: '28 december 2026',
    lead: 'Deze site heeft geen accounts, geen contactformulier en geen cookies. Bezoeken worden geteld met Spoar, mijn eigen zelfgehoste statistieken. Hier staat wat er wordt verwerkt als je remcostoeten.com bezoekt, en door wie.',
    related: {
        href: '/terms',
        label: 'Gebruiksvoorwaarden',
        lead: 'De voorwaarden voor het gebruik van deze site en het hergebruik van de inhoud.'
    },
    sections: [
        {
            title: 'Hosting',
            blocks: [
                {
                    paragraphs: [
                        "Cloudflare host de site. Om pagina's te leveren en misbruik tegen te houden verwerkt Cloudflare je IP-adres, browserheaders en de pagina's die je opvraagt. Ik gebruik deze gegevens niet om profielen van bezoekers te maken."
                    ]
                }
            ]
        },
        {
            title: 'Bezoekstatistieken',
            blocks: [
                {
                    paragraphs: [
                        "Spoar legt vast welke pagina's je opent, vanaf welke site je komt, je land en plaats, je browser en type apparaat, de laadsnelheid, fouten en klikken op externe links. Je browser bewaart een willekeurig bezoekers-id in local storage en een sessie-id in session storage, die met deze gegevens worden meegestuurd.",
                        'Je IP-adres wordt gebruikt om de locatie te bepalen en wordt alleen bewaard als een hash die elke dag verandert. De gegevens staan in mijn eigen database, gehost door Neon, worden niet voor advertenties gebruikt en worden niet automatisch verwijderd. Als je browser Do Not Track of Global Privacy Control meestuurt, wordt er niets vastgelegd.'
                    ]
                }
            ]
        },
        {
            title: 'Sessie-opnames',
            blocks: [
                {
                    paragraphs: [
                        "Kies je voor Allow recording, dan legt Spoar vast wat er gebeurt op de pagina's die je bezoekt: klikken, scrollen, bewegingen van de aanwijzer en de opmaak, zodat een bezoek teruggespeeld kan worden. Tekst op de pagina en formuliervelden worden vervangen door sterretjes, en adressen worden zonder querystring bewaard. Afbeeldingen worden niet afgeschermd, want de opname bewaart hun adres. De bestandstools worden niet opgenomen.",
                        'Zonder je toestemming wordt er niets opgenomen. De opnames staan bij Cloudflare. Alleen ik en mensen die ik toegang geef tot mijn statistieken kunnen ze bekijken. Ze worden niet automatisch verwijderd, dus mail me als je de jouwe weg wilt hebben. Je keuze wordt in je browser onthouden.'
                    ],
                    extra: (
                        <RecordingChoice
                            done='Opnemen staat uit in deze browser, en de bezoekstatistieken ook.'
                            label='Stop met opnemen'
                        />
                    )
                }
            ]
        },
        {
            title: 'Favorieten',
            blocks: [
                {
                    paragraphs: [
                        'Als je een component als favoriet markeert, bewaart de site welke dat is, samen met een versleutelde hash van je IP-adres, zodat één verbinding één keer telt. Het adres zelf wordt niet bewaard en alleen het totaal is zichtbaar. Haal je de favoriet weg, dan wordt de regel verwijderd. De gegevens staan in mijn database, gehost door Neon.'
                    ]
                }
            ]
        },
        {
            title: 'Opgeslagen in je browser',
            blocks: [
                {
                    paragraphs: [
                        'De site bewaart een paar dingen in je eigen browser. Ze verlaten je apparaat niet:'
                    ],
                    list: [
                        'Je keuze voor licht of donker thema, in local storage.',
                        "Je taalkeuze op de juridische pagina's, in session storage.",
                        'Invoer en instellingen van de tools, zoals JSON, tekst, locaties en mediabestanden, in local storage of IndexedDB, zodat je werk een herlaadbeurt overleeft.'
                    ],
                    after: [
                        'Bestanden die je in de tools opent worden in je browser verwerkt en niet naar mij geüpload. Je kunt dit allemaal wissen via de site-instellingen van je browser.'
                    ]
                }
            ]
        },
        {
            title: 'Andere diensten die je browser benadert',
            blocks: [
                {
                    paragraphs: [
                        'Sommige onderdelen laden inhoud rechtstreeks van een andere aanbieder. Die aanbieder ziet dan je IP-adres en browserheaders:'
                    ],
                    list: [
                        'Beeldservers van Last.fm: albumhoezen op de homepage.',
                        'Esri en OpenStreetMap: kaarttegels van Esri en plaatsen zoeken via OpenStreetMap in de kaarttools.',
                        'PDOK (Rijksoverheid): adressen zoeken in de tool Hemelsbreed.',
                        'unpkg: de video-engine van de videotools, alleen geladen als je ze gebruikt.',
                        'jsDelivr: de tekstherkenning en de Engelse taaldata, alleen geladen als je tekst uit een Kiekje-screenshot kopieert.'
                    ],
                    after: [
                        'Links naar GitHub, LinkedIn, Google Maps en andere sites vallen onder het beleid van die sites.'
                    ]
                }
            ]
        },
        {
            title: 'Je rechten',
            blocks: [
                {
                    paragraphs: [
                        'Onder de AVG kun je vragen welke persoonsgegevens ik van je heb en die laten corrigeren of verwijderen. Afgezien van de logs bij Cloudflare, de bezoekstatistieken, de opnames en de favorieten, waarvoor je naam niet wordt gevraagd, heb ik er geen.',
                        EMAIL
                    ]
                }
            ]
        },
        {
            title: 'Contact',
            blocks: [
                {
                    paragraphs: [
                        'Je kunt me mailen met vragen over deze verklaring. Ik probeer te antwoorden, maar kan geen reactie garanderen. Je kunt ook contact opnemen via LinkedIn of GitHub.',
                        EMAIL
                    ]
                }
            ]
        }
    ]
}

export default function PrivacyPage({ searchParams }: Props) {
    return <LegalPage en={en} nl={nl} searchParams={searchParams} />
}
