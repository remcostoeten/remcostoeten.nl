'use client'

import { useEffect, useId, useState } from 'react'

type FieldProps = {
    label: string
    value: string
    onChange: (value: string) => void
    placeholder: string
    valid: boolean
    error?: string
    type?: 'text' | 'password'
}

const FALLBACK_REDIRECT = 'http://127.0.0.1:3000/api/spotify/callback'

function Field({ label, value, onChange, placeholder, valid, error, type = 'text' }: FieldProps) {
    const id = useId()
    const invalid = value.length > 0 && !valid
    return (
        <div>
            <label
                className='mb-1.5 block font-mono text-[11px] text-muted-foreground'
                htmlFor={id}
            >
                {label}
            </label>
            <input
                aria-describedby={invalid ? `${id}-error` : undefined}
                aria-invalid={invalid}
                autoComplete='off'
                className='w-full rounded-[3px] border border-(--color-border-subtle) bg-(--color-page-bg) px-3 py-2 font-mono text-xs text-foreground transition-colors outline-none placeholder:text-muted-foreground/70 focus-visible:border-foreground/40 aria-invalid:border-red-400/60'
                id={id}
                onChange={(event) => onChange(event.target.value.trim())}
                placeholder={placeholder}
                spellCheck={false}
                type={type}
                value={value}
            />
            {invalid && error ? (
                <p className='mt-1 font-mono text-[11px] text-red-400' id={`${id}-error`}>
                    {error}
                </p>
            ) : null}
        </div>
    )
}

export function SpotifyEnvGenerator() {
    const [clientId, setClientId] = useState('')
    const [clientSecret, setClientSecret] = useState('')
    const [refreshToken, setRefreshToken] = useState('')
    const [redirectUri, setRedirectUri] = useState(FALLBACK_REDIRECT)
    const [copied, setCopied] = useState(false)

    useEffect(() => {
        setRedirectUri(`${window.location.origin}/api/spotify/callback`)
    }, [])

    useEffect(() => {
        if (!copied) return
        const timer = window.setTimeout(() => setCopied(false), 1600)
        return () => window.clearTimeout(timer)
    }, [copied])

    const idValid = clientId.length === 32
    const secretValid = clientSecret.length === 32
    const tokenValid = refreshToken.length > 50
    const ready = idValid && secretValid

    const envBlock = [
        '# Spotify Integration',
        `SPOTIFY_CLIENT_ID="${clientId || 'your_client_id'}"`,
        `SPOTIFY_CLIENT_SECRET="${clientSecret || 'your_client_secret'}"`,
        `SPOTIFY_REDIRECT_URI="${redirectUri}"`,
        `SPOTIFY_REFRESH_TOKEN="${refreshToken || 'your_refresh_token'}"`
    ].join('\n')

    const preview = [
        '# Spotify Integration',
        `SPOTIFY_CLIENT_ID="${clientId || 'your_client_id'}"`,
        `SPOTIFY_CLIENT_SECRET="${clientSecret ? '••••••••' : 'your_client_secret'}"`,
        `SPOTIFY_REDIRECT_URI="${redirectUri}"`,
        `SPOTIFY_REFRESH_TOKEN="${refreshToken ? `${refreshToken.slice(0, 20)}...` : 'your_refresh_token'}"`
    ].join('\n')

    async function copy() {
        try {
            await navigator.clipboard.writeText(envBlock)
            setCopied(true)
        } catch {
            setCopied(false)
        }
    }

    return (
        <div className='ps-card my-6'>
            <div className='ps-card-in space-y-4 p-4'>
                <div className='flex flex-wrap items-baseline justify-between gap-2'>
                    <p className='text-sm text-foreground'>Environment generator</p>
                    <a
                        className='font-mono text-[11px] text-muted-foreground underline underline-offset-3 hover:text-foreground'
                        href='https://developer.spotify.com/dashboard'
                        rel='noopener noreferrer'
                        target='_blank'
                    >
                        Spotify dashboard
                    </a>
                </div>
                <div className='grid gap-3 sm:grid-cols-2'>
                    <Field
                        error='Must be exactly 32 characters'
                        label='Client ID'
                        onChange={setClientId}
                        placeholder='32-character ID'
                        valid={idValid}
                        value={clientId}
                    />
                    <Field
                        error='Must be exactly 32 characters'
                        label='Client secret'
                        onChange={setClientSecret}
                        placeholder='32-character secret'
                        type='password'
                        valid={secretValid}
                        value={clientSecret}
                    />
                </div>
                <Field
                    error='Looks too short for a refresh token'
                    label='Refresh token (optional)'
                    onChange={setRefreshToken}
                    placeholder='Paste your refresh token'
                    valid={tokenValid}
                    value={refreshToken}
                />
                <div className='relative'>
                    <pre className='m-0 overflow-x-auto rounded-[3px] border border-(--color-border-subtle) bg-(--color-page-bg) p-3 pr-20 font-mono text-[11.5px] leading-relaxed text-muted-foreground'>
                        <code>{preview}</code>
                    </pre>
                    <button
                        className='absolute top-2 right-2 btn rounded-[3px] px-2 py-1 font-mono text-[11px]'
                        onClick={copy}
                        type='button'
                    >
                        {copied ? 'Copied' : 'Copy'}
                    </button>
                </div>
                <p aria-live='polite' className='font-mono text-[11px] text-muted-foreground'>
                    {ready
                        ? 'Client ID and secret look valid.'
                        : 'Client ID and secret are required.'}
                </p>
            </div>
        </div>
    )
}
