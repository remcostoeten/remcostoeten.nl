import type { Metadata } from 'next'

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
        title: 'Terms of service',
        description:
            'The terms for using remcostoeten.com: MIT licensed content and code samples, fair use, disclaimers and liability. Available in English and Dutch.',
        path: language === 'nl' ? '/terms?lang=nl' : '/terms',
        languages: { en: '/terms', nl: '/terms?lang=nl', 'x-default': '/terms' }
    })
}

const EMAIL = 'stoetenremco [dot] rs [at] gmail [dot] com'

const en: LegalCopy = {
    path: '/terms',
    title: 'Terms of service',
    updatedLabel: 'Updated',
    updated: 'December 10, 2026',
    lead: 'These terms apply to my personal website and blog, remcostoeten.com. By accessing or using the site, you agree to them. I run this portfolio and blog as a developer sharing my work and thoughts. I am not a company.',
    related: {
        href: '/privacy',
        label: 'Privacy policy',
        lead: 'What data this site collects and which rights you have over it.'
    },
    sections: [
        {
            title: 'License',
            blocks: [
                {
                    paragraphs: [
                        'The content and code samples here use the MIT license unless a page says otherwise. You can copy, reuse, or remix them if you keep the license and attribution intact.'
                    ]
                }
            ]
        },
        {
            title: 'What you can do',
            blocks: [
                {
                    heading: 'Read and share content',
                    paragraphs: [
                        'You can read, share, and discuss my posts. I appreciate a link back.'
                    ]
                },
                {
                    heading: 'Reuse code',
                    paragraphs: [
                        'Code snippets and examples are MIT licensed unless a specific file says otherwise.'
                    ]
                },
                {
                    heading: 'Contact',
                    paragraphs: [
                        'You can contact me with questions, collaboration opportunities, or feedback.'
                    ]
                }
            ]
        },
        {
            title: 'What you should avoid',
            blocks: [
                {
                    heading: 'Remove attribution',
                    paragraphs: [
                        'Do not strip the MIT license or misrepresent authorship of code or articles.'
                    ]
                },
                {
                    heading: 'Abuse the platform',
                    paragraphs: ['Do not use the site or its tools to send spam or to harm others.']
                },
                {
                    heading: 'Careless automated scraping',
                    paragraphs: [
                        'Use scrapers responsibly. Do not overload the site or bypass its protections.'
                    ]
                },
                {
                    heading: 'Security bypass',
                    paragraphs: [
                        'Do not try to bypass security controls or reverse engineer private features.'
                    ]
                }
            ]
        },
        {
            title: 'Content and intellectual property',
            blocks: [
                {
                    heading: 'My content',
                    paragraphs: [
                        'I own the intellectual property in my blog posts, tutorials, and original content. Unless noted otherwise, you can reuse them under the MIT license with attribution.',
                        'When reusing, keep the license intact and credit remcostoeten.com.'
                    ]
                },
                {
                    heading: 'Fair use',
                    paragraphs: [
                        'You can quote and share limited amounts for education, commentary, or criticism under fair use principles, with proper attribution.'
                    ]
                }
            ]
        },
        {
            title: 'Privacy and data',
            blocks: [
                {
                    paragraphs: ['My privacy policy explains:'],
                    list: [
                        'What data I collect and why.',
                        'How I use and protect your information.',
                        'Your rights regarding your data.'
                    ],
                    after: [
                        'The site has no accounts, analytics or tracking cookies. The privacy policy lists what the hosting and the tools still process.'
                    ]
                }
            ]
        },
        {
            title: 'Disclaimers',
            blocks: [
                {
                    heading: 'Content accuracy',
                    paragraphs: [
                        'I try to keep information accurate, but it may contain errors or become outdated. Technical tutorials might not work in every environment. Use this content at your own risk.'
                    ]
                },
                {
                    heading: 'No professional advice',
                    paragraphs: [
                        'I write about my own opinions and experiences on this personal blog. The content is not professional advice or guidance.'
                    ]
                }
            ]
        },
        {
            title: 'Site availability',
            blocks: [
                {
                    paragraphs: [
                        'I run this as a personal website, not a commercial service. I try to keep it running, but:'
                    ],
                    list: [
                        'No uptime guarantees or service level agreements.',
                        'Temporary downtime for maintenance may occur.',
                        'Features may change or be removed without notice.'
                    ],
                    after: ['I provide this service as is, without warranties.']
                }
            ]
        },
        {
            title: 'Limits on liability',
            blocks: [
                {
                    paragraphs: ['To the fullest extent permitted by law:'],
                    list: [
                        'I am not liable for damages arising from site use.',
                        'I am not responsible for third-party content or links.',
                        'I am not liable for code issues in tutorials.'
                    ],
                    after: ['This is a personal project. Use it responsibly and at your own risk.']
                }
            ]
        },
        {
            title: 'Changes to these terms',
            blocks: [
                {
                    paragraphs: [
                        'I may update these terms from time to time. Changes take effect as soon as I publish them. If you keep using the site, you accept the updated terms.',
                        'I will announce major changes in a blog post or notice on the site.'
                    ]
                }
            ]
        },
        {
            title: 'Contact',
            blocks: [
                {
                    paragraphs: [
                        'You can email me. I try to reply, but I cannot guarantee a response. You can also contact me on LinkedIn or GitHub.',
                        EMAIL
                    ]
                }
            ]
        }
    ]
}

const nl: LegalCopy = {
    path: '/terms',
    title: 'Gebruiksvoorwaarden',
    updatedLabel: 'Bijgewerkt',
    updated: '10 december 2026',
    lead: 'Deze voorwaarden gelden voor mijn persoonlijke website en blog, remcostoeten.com. Door de site te gebruiken ga je ermee akkoord. Ik beheer dit portfolio en blog als ontwikkelaar en deel hier mijn werk en ideeën. Ik ben geen bedrijf.',
    related: {
        href: '/privacy',
        label: 'Privacyverklaring',
        lead: 'Welke gegevens deze site verzamelt en welke rechten je daarover hebt.'
    },
    sections: [
        {
            title: 'Licentie',
            blocks: [
                {
                    paragraphs: [
                        'De inhoud en codevoorbeelden hier vallen onder de MIT-licentie, tenzij anders vermeld. Je mag ze kopiëren, hergebruiken of aanpassen als je de licentie en naamsvermelding behoudt.'
                    ]
                }
            ]
        },
        {
            title: 'Wat je mag doen',
            blocks: [
                {
                    heading: 'Lezen en delen',
                    paragraphs: [
                        'Je mag mijn berichten lezen, delen en bespreken. Ik waardeer een link naar de site.'
                    ]
                },
                {
                    heading: 'Code hergebruiken',
                    paragraphs: [
                        'Codefragmenten en voorbeelden zijn MIT-gelicentieerd tenzij een bestand anders aangeeft.'
                    ]
                },
                {
                    heading: 'Contact opnemen',
                    paragraphs: [
                        'Je kunt contact opnemen met vragen, voorstellen voor samenwerking of feedback.'
                    ]
                }
            ]
        },
        {
            title: 'Wat je beter vermijdt',
            blocks: [
                {
                    heading: 'Naamsvermelding verwijderen',
                    paragraphs: [
                        'Verwijder de MIT-licentie niet en doe geen verkeerde voorstelling van auteurschap.'
                    ]
                },
                {
                    heading: 'Misbruik van het platform',
                    paragraphs: [
                        'Gebruik de site of de tools niet om spam te versturen of anderen te schaden.'
                    ]
                },
                {
                    heading: 'Onzorgvuldig scrapen',
                    paragraphs: [
                        'Gebruik scrapers verantwoord. De site overbelasten of beveiliging omzeilen mag niet.'
                    ]
                },
                {
                    heading: 'Beveiliging omzeilen',
                    paragraphs: [
                        'Probeer geen beveiligingsmaatregelen te omzeilen of de werking van privéfuncties via reverse engineering te achterhalen.'
                    ]
                }
            ]
        },
        {
            title: 'Inhoud en intellectueel eigendom',
            blocks: [
                {
                    heading: 'Mijn inhoud',
                    paragraphs: [
                        'Mijn blogposts, tutorials en originele inhoud zijn mijn intellectuele eigendom. Tenzij anders vermeld mag je ze onder de MIT-licentie hergebruiken met naamsvermelding.',
                        'Behoud bij hergebruik de licentie en vermeld remcostoeten.com als bron.'
                    ]
                },
                {
                    heading: 'Fair use',
                    paragraphs: [
                        'Je mag beperkt citeren en delen voor onderwijs, commentaar of kritiek binnen de regels van fair use, met juiste naamsvermelding.'
                    ]
                }
            ]
        },
        {
            title: 'Privacy en gegevens',
            blocks: [
                {
                    paragraphs: ['Mijn privacyverklaring beschrijft:'],
                    list: [
                        'Welke gegevens ik verzamel en waarom.',
                        'Hoe ik je gegevens gebruik en beveilig.',
                        'Welke rechten je hebt over je gegevens.'
                    ],
                    after: [
                        'De site heeft geen accounts, geen bezoekstatistieken en geen trackingcookies. De privacyverklaring beschrijft wat de hosting en de tools nog wel verwerken.'
                    ]
                }
            ]
        },
        {
            title: 'Disclaimers',
            blocks: [
                {
                    heading: 'Nauwkeurigheid',
                    paragraphs: [
                        'Ik probeer de informatie nauwkeurig te houden, maar die kan fouten bevatten of verouderen. Technische tutorials werken mogelijk niet in elke omgeving. Gebruik deze inhoud op eigen risico.'
                    ]
                },
                {
                    heading: 'Geen professioneel advies',
                    paragraphs: [
                        'Ik schrijf op dit persoonlijke blog over mijn eigen mening en ervaring. De inhoud is geen professioneel advies.'
                    ]
                }
            ]
        },
        {
            title: 'Beschikbaarheid',
            blocks: [
                {
                    paragraphs: [
                        'Ik beheer dit als persoonlijke website, niet als commerciële dienst. Ik probeer de site draaiend te houden, maar:'
                    ],
                    list: [
                        'Er zijn geen uptime-garanties of service level agreements.',
                        'Tijdelijke downtime voor onderhoud kan voorkomen.',
                        'Functies kunnen zonder aankondiging veranderen of verdwijnen.'
                    ],
                    after: ['Ik bied deze dienst aan zoals hij is, zonder garanties.']
                }
            ]
        },
        {
            title: 'Aansprakelijkheid',
            blocks: [
                {
                    paragraphs: ['Voor zover wettelijk toegestaan:'],
                    list: [
                        'Ben ik niet aansprakelijk voor schade die voortkomt uit gebruik van de site.',
                        'Ben ik niet verantwoordelijk voor inhoud of links van derden.',
                        'Ben ik niet aansprakelijk voor codeproblemen in tutorials.'
                    ],
                    after: [
                        'Dit is een persoonlijk project. Gebruik het verantwoord en op eigen risico.'
                    ]
                }
            ]
        },
        {
            title: 'Wijzigingen in de voorwaarden',
            blocks: [
                {
                    paragraphs: [
                        'Ik kan deze voorwaarden af en toe bijwerken. Wijzigingen zijn direct van kracht na publicatie. Door de site te blijven gebruiken accepteer je de bijgewerkte voorwaarden.',
                        'Grote wijzigingen kondig ik aan in een blogpost of melding op de site.'
                    ]
                }
            ]
        },
        {
            title: 'Contact',
            blocks: [
                {
                    paragraphs: [
                        'Je kunt me mailen. Ik probeer te antwoorden, maar kan geen reactie garanderen. Je kunt ook contact opnemen via LinkedIn of GitHub.',
                        EMAIL
                    ]
                }
            ]
        }
    ]
}

export default function TermsPage({ searchParams }: Props) {
    return <LegalPage en={en} nl={nl} searchParams={searchParams} />
}
