'use client'

import { AuthDrawer, AuthProvider, useAuth } from '@remcostoeten/auth-drawer'
import { createMockAdapter } from '@remcostoeten/auth-drawer/adapters/mock'

const demoEmail = 'demo@remcostoeten.com'
const demoPassword = 'password'

const adapter = createMockAdapter({ mockEmail: demoEmail, mockPassword: demoPassword })

const button =
    'btn rounded-sm px-2.5 py-1.5 text-foreground active:scale-[0.97] disabled:opacity-50'

function DemoPanel() {
    const { user, isPending, openDrawer, signOut } = useAuth()

    return (
        <div>
            <div className='flex flex-wrap items-center gap-3'>
                {user ? (
                    <>
                        <span className='text-sm text-foreground'>
                            Signed in as <span className='font-mono text-xs'>{user.email}</span>
                        </span>
                        <button type='button' onClick={() => void signOut()} className={button}>
                            Sign out
                        </button>
                    </>
                ) : (
                    <button
                        type='button'
                        onClick={openDrawer}
                        disabled={isPending}
                        className={button}
                    >
                        Open the auth drawer
                    </button>
                )}
            </div>
            <dl className='mt-4 grid gap-1 font-mono text-[11px] text-muted-foreground'>
                <div className='flex gap-2'>
                    <dt>email</dt>
                    <dd className='text-foreground'>{demoEmail}</dd>
                </div>
                <div className='flex gap-2'>
                    <dt>password</dt>
                    <dd className='text-foreground'>{demoPassword}</dd>
                </div>
                <div className='flex gap-2'>
                    <dt>error state</dt>
                    <dd>try spam@example.com to hit the rate limiter</dd>
                </div>
            </dl>
        </div>
    )
}

export function AuthDrawerDemo() {
    return (
        <AuthProvider adapter={adapter}>
            <DemoPanel />
            <AuthDrawer adapter={adapter} hideTrigger />
        </AuthProvider>
    )
}
