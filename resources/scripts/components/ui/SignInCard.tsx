import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import classNames from 'classnames';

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

const LockIcon: React.FC<{ className?: string }> = ({ className }) => (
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
        <rect width={'18'} height={'11'} x={'3'} y={'11'} rx={'2'} ry={'2'} />
        <path d={'M7 11V7a5 5 0 0 1 10 0v4'} />
    </svg>
);

const EyeIcon: React.FC<{ className?: string }> = ({ className }) => (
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
        <path d={'M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0'} />
        <circle cx={'12'} cy={'12'} r={'3'} />
    </svg>
);

const EyeClosedIcon: React.FC<{ className?: string }> = ({ className }) => (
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
        <path d={'m15 18-.722-3.25'} />
        <path d={'M2 8a10.645 10.645 0 0 0 20 0'} />
        <path d={'m20 15-1.726-2.05'} />
        <path d={'m4 15 1.726-2.05'} />
        <path d={'m9 18 .722-3.25'} />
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

export interface SignInCardProps {
    siteName: string;
    username: string;
    password: string;
    usernameError?: string;
    passwordError?: string;
    isSubmitting: boolean;
    onUsernameChange: (value: string) => void;
    onPasswordChange: (value: string) => void;
    onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
    flash?: React.ReactNode;
    recaptcha?: React.ReactNode;
}

export const SignInCard: React.FC<SignInCardProps> = ({
    siteName,
    username,
    password,
    usernameError,
    passwordError,
    isSubmitting,
    onUsernameChange,
    onPasswordChange,
    onSubmit,
    flash,
    recaptcha,
}) => {
    const [showPassword, setShowPassword] = useState(false);
    const [focusedInput, setFocusedInput] = useState<'username' | 'password' | null>(null);
    const [rememberMe, setRememberMe] = useState(false);

    const initialLetter = (siteName || 'K').trim().charAt(0).toUpperCase();

    return (
        <div className={'min-h-screen w-full bg-transparent relative overflow-hidden flex flex-col items-center justify-center px-4 py-8'}>
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className={'w-full max-w-sm relative z-10'}
            >
                {flash && <div className={'mb-3'}>{flash}</div>}

                <div className={'relative'}>
                    <div className={'relative group'}>
                        {/* Card glow effect */}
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

                        {/* Traveling light beam effect */}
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

                            {/* Subtle corner glow spots */}
                            <motion.div
                                className={'absolute top-0 left-0 h-[5px] w-[5px] rounded-full bg-white/40 blur-[1px]'}
                                animate={{ opacity: [0.2, 0.4, 0.2] }}
                                transition={{ duration: 2, repeat: Infinity, repeatType: 'mirror' }}
                            />
                            <motion.div
                                className={'absolute top-0 right-0 h-[8px] w-[8px] rounded-full bg-white/60 blur-[2px]'}
                                animate={{ opacity: [0.2, 0.4, 0.2] }}
                                transition={{ duration: 2.4, repeat: Infinity, repeatType: 'mirror', delay: 0.5 }}
                            />
                            <motion.div
                                className={'absolute bottom-0 right-0 h-[8px] w-[8px] rounded-full bg-white/60 blur-[2px]'}
                                animate={{ opacity: [0.2, 0.4, 0.2] }}
                                transition={{ duration: 2.2, repeat: Infinity, repeatType: 'mirror', delay: 1 }}
                            />
                            <motion.div
                                className={'absolute bottom-0 left-0 h-[5px] w-[5px] rounded-full bg-white/40 blur-[1px]'}
                                animate={{ opacity: [0.2, 0.4, 0.2] }}
                                transition={{ duration: 2.3, repeat: Infinity, repeatType: 'mirror', delay: 1.5 }}
                            />
                        </div>

                        {/* Card border glow */}
                        <div className={'absolute -inset-[0.5px] rounded-2xl bg-gradient-to-r from-white/5 via-white/10 to-white/5 opacity-0 group-hover:opacity-70 transition-opacity duration-500 pointer-events-none'} />

                        {/* Glass card background */}
                        <div className={'relative bg-black/40 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-2xl overflow-hidden'}>
                            <div
                                className={'absolute inset-0 opacity-[0.03] pointer-events-none'}
                                style={{
                                    backgroundImage:
                                        'linear-gradient(135deg, white 0.5px, transparent 0.5px), linear-gradient(45deg, white 0.5px, transparent 0.5px)',
                                    backgroundSize: '30px 30px',
                                }}
                            />

                            {/* Logo and header */}
                            <div className={'relative z-10 text-center space-y-1 mb-5'}>
                                <motion.div
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ type: 'spring', duration: 0.8 }}
                                    className={'mx-auto w-10 h-10 rounded-full border border-white/10 flex items-center justify-center relative overflow-hidden'}
                                >
                                    <span className={'text-lg font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-white/70'}>
                                        {initialLetter}
                                    </span>
                                    <div className={'absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-50'} />
                                </motion.div>

                                <motion.h1
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className={'text-xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-white/80'}
                                >
                                    Welcome Back
                                </motion.h1>

                                <motion.p
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.3 }}
                                    className={'text-white/60 text-xs'}
                                >
                                    Sign in to continue to {siteName}
                                </motion.p>
                            </div>

                            {/* Login form */}
                            <form onSubmit={onSubmit} className={'relative z-10 space-y-4'}>
                                <div className={'space-y-3'}>
                                    {/* Username or Email input */}
                                    <motion.div
                                        className={classNames('relative', focusedInput === 'username' && 'z-10')}
                                        whileHover={{ scale: 1.01 }}
                                        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                                    >
                                        <div className={'relative flex items-center overflow-hidden rounded-lg'}>
                                            <MailIcon
                                                className={classNames(
                                                    'absolute left-3 w-4 h-4 transition-all duration-300 pointer-events-none',
                                                    focusedInput === 'username' ? 'text-white' : 'text-white/40'
                                                )}
                                            />
                                            <input
                                                type={'text'}
                                                name={'username'}
                                                autoComplete={'username'}
                                                placeholder={'Username or Email'}
                                                value={username}
                                                disabled={isSubmitting}
                                                onChange={(e) => onUsernameChange(e.target.value)}
                                                onFocus={() => setFocusedInput('username')}
                                                onBlur={() => setFocusedInput(null)}
                                                className={
                                                    'w-full h-10 rounded-lg border border-transparent bg-white/5 pl-10 pr-3 text-sm text-white placeholder-white/30 outline-none transition-all duration-300 focus:border-white/20 focus:bg-white/10 disabled:opacity-50'
                                                }
                                            />
                                        </div>
                                        {usernameError && <p className={'mt-1 text-xs text-red-400'}>{usernameError}</p>}
                                    </motion.div>

                                    {/* Password input */}
                                    <motion.div
                                        className={classNames('relative', focusedInput === 'password' && 'z-10')}
                                        whileHover={{ scale: 1.01 }}
                                        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                                    >
                                        <div className={'relative flex items-center overflow-hidden rounded-lg'}>
                                            <LockIcon
                                                className={classNames(
                                                    'absolute left-3 w-4 h-4 transition-all duration-300 pointer-events-none',
                                                    focusedInput === 'password' ? 'text-white' : 'text-white/40'
                                                )}
                                            />
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                name={'password'}
                                                autoComplete={'current-password'}
                                                placeholder={'Password'}
                                                value={password}
                                                disabled={isSubmitting}
                                                onChange={(e) => onPasswordChange(e.target.value)}
                                                onFocus={() => setFocusedInput('password')}
                                                onBlur={() => setFocusedInput(null)}
                                                className={
                                                    'w-full h-10 rounded-lg border border-transparent bg-white/5 pl-10 pr-10 text-sm text-white placeholder-white/30 outline-none transition-all duration-300 focus:border-white/20 focus:bg-white/10 disabled:opacity-50'
                                                }
                                            />
                                            <button
                                                type={'button'}
                                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                                onClick={() => setShowPassword((prev) => !prev)}
                                                className={'absolute right-3 cursor-pointer text-white/40 hover:text-white transition-colors duration-300'}
                                            >
                                                {showPassword ? (
                                                    <EyeIcon className={'w-4 h-4'} />
                                                ) : (
                                                    <EyeClosedIcon className={'w-4 h-4'} />
                                                )}
                                            </button>
                                        </div>
                                        {passwordError && <p className={'mt-1 text-xs text-red-400'}>{passwordError}</p>}
                                    </motion.div>
                                </div>

                                {/* Remember me & Forgot password */}
                                <div className={'flex items-center justify-between pt-1'}>
                                    <div className={'flex items-center space-x-2'}>
                                        <div className={'relative flex items-center'}>
                                            <input
                                                id={'remember-me'}
                                                name={'remember-me'}
                                                type={'checkbox'}
                                                checked={rememberMe}
                                                onChange={() => setRememberMe((prev) => !prev)}
                                                className={
                                                    'appearance-none h-4 w-4 rounded border border-white/20 bg-white/5 checked:bg-white checked:border-white focus:outline-none focus:ring-1 focus:ring-white/30 transition-all duration-200 cursor-pointer'
                                                }
                                            />
                                            {rememberMe && (
                                                <motion.div
                                                    initial={{ opacity: 0, scale: 0.5 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    className={'absolute inset-0 flex items-center justify-center text-black pointer-events-none'}
                                                >
                                                    <svg
                                                        xmlns={'http://www.w3.org/2000/svg'}
                                                        width={'12'}
                                                        height={'12'}
                                                        viewBox={'0 0 24 24'}
                                                        fill={'none'}
                                                        stroke={'currentColor'}
                                                        strokeWidth={'3'}
                                                        strokeLinecap={'round'}
                                                        strokeLinejoin={'round'}
                                                    >
                                                        <polyline points={'20 6 9 17 4 12'} />
                                                    </svg>
                                                </motion.div>
                                            )}
                                        </div>
                                        <label
                                            htmlFor={'remember-me'}
                                            className={'text-xs text-white/60 hover:text-white/80 transition-colors duration-200 cursor-pointer'}
                                        >
                                            Remember me
                                        </label>
                                    </div>

                                    <div className={'text-xs'}>
                                        <Link
                                            to={'/auth/password'}
                                            className={'text-white/60 hover:text-white transition-colors duration-200 no-underline'}
                                        >
                                            Forgot password?
                                        </Link>
                                    </div>
                                </div>

                                {recaptcha}

                                {/* Sign in button */}
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    type={'submit'}
                                    disabled={isSubmitting}
                                    className={'w-full relative group/button mt-5 cursor-pointer disabled:cursor-not-allowed'}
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
                                                    Sign In
                                                    <ArrowRightIcon className={'w-3.5 h-3.5 group-hover/button:translate-x-1 transition-transform duration-300'} />
                                                </motion.span>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </motion.button>
                            </form>
                        </div>
                    </div>
                </div>

                <p className={'text-center text-white/50 text-xs mt-5'}>
                    &copy; 2026 - Kasawa &amp; Pterodactyl
                </p>
            </motion.div>
        </div>
    );
};

export default SignInCard;
