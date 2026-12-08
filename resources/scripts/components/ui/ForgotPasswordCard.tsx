import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import classNames from 'classnames';
import PterodactylLogo from '@/assets/images/pterodactyl.svg';

const MailIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg
        xmlns={'http://www.w3.org/2000/svg'}
        viewBox={'0 0 24 24'}
        fill={'none'}
        stroke={'currentColor'}
        strokeWidth={'2'}
        strokeLinecap={'round'}
        strokeLinejoin={'round'}
        className={className}
    >
        <rect width={'20'} height={'16'} x={'2'} y={'4'} rx={'2'} />
        <path d={'m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7'} />
    </svg>
);

const ArrowRightIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg
        xmlns={'http://www.w3.org/2000/svg'}
        viewBox={'0 0 24 24'}
        fill={'none'}
        stroke={'currentColor'}
        strokeWidth={'2'}
        strokeLinecap={'round'}
        strokeLinejoin={'round'}
        className={className}
    >
        <path d={'M5 12h14'} />
        <path d={'m12 5 7 7-7 7'} />
    </svg>
);

export interface ForgotPasswordCardProps {
    siteName: string;
    email: string;
    emailError?: string;
    isSubmitting: boolean;
    onEmailChange: (value: string) => void;
    onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
    recaptcha?: React.ReactNode;
}

export const ForgotPasswordCard: React.FC<ForgotPasswordCardProps> = ({
    siteName,
    email,
    emailError,
    isSubmitting,
    onEmailChange,
    onSubmit,
    recaptcha,
}) => {
    const [focused, setFocused] = useState(false);

    return (
        <>
        <div className={'min-h-screen w-full bg-transparent relative overflow-hidden flex flex-col items-center justify-center px-4 py-8'}>
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className={'w-full max-w-sm relative z-10'}
            >
                <div className={'relative'}>
                    <div className={'relative group'}>
                        <motion.div
                            className={'absolute -inset-[1px] rounded-2xl opacity-0 group-hover:opacity-70 transition-opacity duration-700 pointer-events-none'}
                            animate={{
                                boxShadow: [
                                    '0 0 10px 2px rgba(255,255,255,0.03)',
                                    '0 0 15px 5px rgba(255,255,255,0.05)',
                                    '0 0 10px 2px rgba(255,255,255,0.03)',
                                ],
                                opacity: [0.2, 0.4, 0.2],
                            }}
                            transition={{
                                duration: 4,
                                repeat: Infinity,
                                ease: 'easeInOut',
                                repeatType: 'mirror',
                            }}
                        />

                        <div className={'absolute -inset-[1px] rounded-2xl overflow-hidden pointer-events-none'}>
                            <motion.div
                                className={'absolute top-0 left-0 h-[3px] w-[50%] bg-gradient-to-r from-transparent via-white to-transparent opacity-70'}
                                initial={{ filter: 'blur(2px)' }}
                                animate={{
                                    left: ['-50%', '100%'],
                                    opacity: [0.3, 0.7, 0.3],
                                    filter: ['blur(1px)', 'blur(2.5px)', 'blur(1px)'],
                                }}
                                transition={{
                                    left: { duration: 2.5, ease: 'easeInOut', repeat: Infinity, repeatDelay: 1 },
                                    opacity: { duration: 1.2, repeat: Infinity, repeatType: 'mirror' },
                                    filter: { duration: 1.5, repeat: Infinity, repeatType: 'mirror' },
                                }}
                            />
                            <motion.div
                                className={'absolute top-0 right-0 h-[50%] w-[3px] bg-gradient-to-b from-transparent via-white to-transparent opacity-70'}
                                initial={{ filter: 'blur(2px)' }}
                                animate={{
                                    top: ['-50%', '100%'],
                                    opacity: [0.3, 0.7, 0.3],
                                    filter: ['blur(1px)', 'blur(2.5px)', 'blur(1px)'],
                                }}
                                transition={{
                                    top: { duration: 2.5, ease: 'easeInOut', repeat: Infinity, repeatDelay: 1, delay: 0.6 },
                                    opacity: { duration: 1.2, repeat: Infinity, repeatType: 'mirror', delay: 0.6 },
                                    filter: { duration: 1.5, repeat: Infinity, repeatType: 'mirror', delay: 0.6 },
                                }}
                            />
                            <motion.div
                                className={'absolute bottom-0 right-0 h-[3px] w-[50%] bg-gradient-to-r from-transparent via-white to-transparent opacity-70'}
                                initial={{ filter: 'blur(2px)' }}
                                animate={{
                                    right: ['-50%', '100%'],
                                    opacity: [0.3, 0.7, 0.3],
                                    filter: ['blur(1px)', 'blur(2.5px)', 'blur(1px)'],
                                }}
                                transition={{
                                    right: { duration: 2.5, ease: 'easeInOut', repeat: Infinity, repeatDelay: 1, delay: 1.2 },
                                    opacity: { duration: 1.2, repeat: Infinity, repeatType: 'mirror', delay: 1.2 },
                                    filter: { duration: 1.5, repeat: Infinity, repeatType: 'mirror', delay: 1.2 },
                                }}
                            />
                            <motion.div
                                className={'absolute bottom-0 left-0 h-[50%] w-[3px] bg-gradient-to-b from-transparent via-white to-transparent opacity-70'}
                                initial={{ filter: 'blur(2px)' }}
                                animate={{
                                    bottom: ['-50%', '100%'],
                                    opacity: [0.3, 0.7, 0.3],
                                    filter: ['blur(1px)', 'blur(2.5px)', 'blur(1px)'],
                                }}
                                transition={{
                                    bottom: { duration: 2.5, ease: 'easeInOut', repeat: Infinity, repeatDelay: 1, delay: 1.8 },
                                    opacity: { duration: 1.2, repeat: Infinity, repeatType: 'mirror', delay: 1.8 },
                                    filter: { duration: 1.5, repeat: Infinity, repeatType: 'mirror', delay: 1.8 },
                                }}
                            />
                        </div>

                        <div className={'absolute -inset-[0.5px] rounded-2xl bg-gradient-to-r from-white/5 via-white/10 to-white/5 opacity-0 group-hover:opacity-70 transition-opacity duration-500 pointer-events-none'} />

                        <div className={'relative bg-black/40 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-2xl overflow-hidden'}>
                            <div
                                className={'absolute inset-0 opacity-[0.03] pointer-events-none'}
                                style={{
                                    backgroundImage:
                                        'linear-gradient(135deg, white 0.5px, transparent 0.5px), linear-gradient(45deg, white 0.5px, transparent 0.5px)',
                                    backgroundSize: '30px 30px',
                                }}
                            />

                            <div className={'relative z-10 text-center space-y-1 mb-5'}>
                                <motion.div
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ type: 'spring', duration: 0.8 }}
                                    className={'mx-auto w-12 h-12 rounded-full border border-white/10 bg-white/5 flex items-center justify-center relative overflow-hidden'}
                                >
                                    <img
                                        src={PterodactylLogo}
                                        alt={siteName}
                                        className={'w-8 h-8 object-contain relative z-10'}
                                    />
                                    <div className={'absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-50'} />
                                </motion.div>

                                <motion.h1
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.15 }}
                                    className={'text-xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-white/80'}
                                >
                                    Request Password Reset
                                </motion.h1>

                                <motion.p
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.25 }}
                                    className={'text-white/60 text-xs leading-relaxed'}
                                >
                                    Enter your account email address to receive instructions on resetting your password.
                                </motion.p>
                            </div>

                            <form onSubmit={onSubmit} className={'relative z-10 space-y-4'}>
                                <motion.div
                                    className={classNames('relative', focused && 'z-10')}
                                    whileHover={{ scale: 1.01 }}
                                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                                >
                                    <div className={'relative flex items-center overflow-hidden rounded-lg'}>
                                        <MailIcon
                                            className={classNames(
                                                'absolute left-3 w-4 h-4 transition-all duration-300 pointer-events-none',
                                                focused ? 'text-white' : 'text-white/40'
                                            )}
                                        />
                                        <input
                                            type={'email'}
                                            name={'email'}
                                            autoComplete={'email'}
                                            placeholder={'Email address'}
                                            value={email}
                                            disabled={isSubmitting}
                                            onChange={(e) => onEmailChange(e.target.value)}
                                            onFocus={() => setFocused(true)}
                                            onBlur={() => setFocused(false)}
                                            className={
                                                'w-full h-10 rounded-lg border border-transparent bg-white/5 pl-10 pr-3 text-sm text-white placeholder-white/30 outline-none transition-all duration-300 focus:border-white/20 focus:bg-white/10 disabled:opacity-50'
                                            }
                                        />
                                    </div>
                                    {emailError && <p className={'mt-1 text-xs text-red-400'}>{emailError}</p>}
                                </motion.div>

                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    type={'submit'}
                                    disabled={isSubmitting}
                                    className={'w-full relative group/button mt-4 cursor-pointer disabled:cursor-not-allowed'}
                                >
                                    <div className={'absolute inset-0 bg-white/10 rounded-lg blur-lg opacity-0 group-hover/button:opacity-70 transition-opacity duration-300'} />
                                    <div className={'relative overflow-hidden bg-white text-black font-medium h-10 rounded-lg transition-all duration-300 flex items-center justify-center'}>
                                        <motion.div
                                            className={'absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0'}
                                            animate={{ x: ['-100%', '100%'] }}
                                            transition={{ duration: 1.5, ease: 'easeInOut', repeat: Infinity, repeatDelay: 1 }}
                                            style={{ opacity: isSubmitting ? 1 : 0, transition: 'opacity 0.3s ease' }}
                                        />
                                        <AnimatePresence exitBeforeEnter>
                                            {isSubmitting ? (
                                                <motion.div
                                                    key={'loading'}
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    exit={{ opacity: 0 }}
                                                    className={'flex items-center justify-center'}
                                                >
                                                    <div className={'w-4 h-4 border-2 border-black/70 border-t-transparent rounded-full animate-spin'} />
                                                </motion.div>
                                            ) : (
                                                <motion.span
                                                    key={'button-text'}
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    exit={{ opacity: 0 }}
                                                    className={'flex items-center justify-center gap-1 text-sm font-medium'}
                                                >
                                                    Send Email
                                                    <ArrowRightIcon className={'w-3.5 h-3.5 group-hover/button:translate-x-1 transition-transform duration-300'} />
                                                </motion.span>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </motion.button>

                                <div className={'pt-2 text-center'}>
                                    <Link
                                        to={'/auth/login'}
                                        className={'text-xs text-white/60 hover:text-white transition-colors duration-200 no-underline'}
                                    >
                                        Return to Login
                                    </Link>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                <p className={'text-center text-white/50 text-xs mt-5'}>
                    &copy; 2026 - Kasawa &amp; Pterodactyl
                </p>
            </motion.div>
        </div>
        {recaptcha}
        </>
    );
};

export default ForgotPasswordCard;
