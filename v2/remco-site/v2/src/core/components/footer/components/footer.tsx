import { getLemmerWeather } from '@/core/services/weather'

import { describeWeather } from '../scene/lemmer-weather'
import { FooterNav } from './footer-nav'
import { FooterStage } from './footer-stage'

import '../styles/footer.css'

export async function Footer() {
    const weather = await getLemmerWeather()

    return (
        <FooterStage linocut summary={weather && describeWeather(weather)} weather={weather}>
            <FooterNav className='lm-links' />
        </FooterStage>
    )
}
