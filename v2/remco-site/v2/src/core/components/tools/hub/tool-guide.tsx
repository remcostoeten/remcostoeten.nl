import type { ToolSeoContent } from '../constants/tool-seo'

type Props = {
    name: string
    content: ToolSeoContent
}

export function ToolGuide({ name, content }: Props) {
    return (
        <section aria-labelledby='tool-guide' className='ps-sec' data-shown=''>
            <header className='ps-head'>
                <h2 id='tool-guide'>About {name}</h2>
                <span className='ps-meta'>Guide</span>
            </header>
            <div className='ps-body'>
                <div className='ps-prose'>
                    <p>{content.intro}</p>
                    <h3>What it does</h3>
                    <ul>
                        {content.highlights.map((highlight) => (
                            <li key={highlight}>{highlight}</li>
                        ))}
                    </ul>
                    <h3>How to use it</h3>
                    <ol>
                        {content.steps.map((step) => (
                            <li key={step}>{step}</li>
                        ))}
                    </ol>
                    <h3>Supported formats</h3>
                    <p>{content.formats}</p>
                    <h3>Questions</h3>
                    {content.faqs.map((faq) => (
                        <div key={faq.question}>
                            <h4 className='font-medium text-foreground'>{faq.question}</h4>
                            <p className='mt-1'>{faq.answer}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
