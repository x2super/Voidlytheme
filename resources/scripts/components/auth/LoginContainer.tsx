import React, { useEffect, useRef, useState } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import login from '@/api/auth/login';
import { useStoreState } from 'easy-peasy';
import { Formik, FormikHelpers } from 'formik';
import { object, string } from 'yup';
import Reaptcha from 'reaptcha';
import useFlash from '@/plugins/useFlash';
import FlashMessageRender from '@/components/FlashMessageRender';
import SignInCard from '@/components/ui/SignInCard';

interface Values {
    username: string;
    password: string;
}

const LoginContainer = ({ history }: RouteComponentProps) => {
    const ref = useRef<Reaptcha>(null);
    const [token, setToken] = useState('');

    const { clearFlashes, clearAndAddHttpError } = useFlash();
    const { name: siteName, recaptcha } = useStoreState((state) => state.settings.data!);
    const { enabled: recaptchaEnabled, siteKey } = recaptcha;

    useEffect(() => {
        clearFlashes();
    }, []);

    const onSubmit = (values: Values, { setSubmitting }: FormikHelpers<Values>) => {
        clearFlashes();

        if (recaptchaEnabled && !token) {
            ref.current!.execute().catch((error) => {
                console.error(error);

                setSubmitting(false);
                clearAndAddHttpError({ error });
            });

            return;
        }

        login({ ...values, recaptchaData: token })
            .then((response) => {
                if (response.complete) {
                    // @ts-expect-error this is valid
                    window.location = response.intended || '/';
                    return;
                }

                history.replace('/auth/login/checkpoint', { token: response.confirmationToken });
            })
            .catch((error) => {
                console.error(error);

                setToken('');
                if (ref.current) ref.current.reset();

                setSubmitting(false);
                clearAndAddHttpError({ error });
            });
    };

    return (
        <Formik
            onSubmit={onSubmit}
            initialValues={{ username: '', password: '' }}
            validationSchema={object().shape({
                username: string().required('A username or email must be provided.'),
                password: string().required('Please enter your account password.'),
            })}
        >
            {({ values, errors, touched, isSubmitting, setFieldValue, setSubmitting, submitForm, handleSubmit }) => (
                <SignInCard
                    siteName={siteName || 'Kasawa'}
                    username={values.username}
                    password={values.password}
                    usernameError={touched.username ? errors.username : undefined}
                    passwordError={touched.password ? errors.password : undefined}
                    isSubmitting={isSubmitting}
                    onUsernameChange={(val) => setFieldValue('username', val)}
                    onPasswordChange={(val) => setFieldValue('password', val)}
                    onSubmit={handleSubmit}
                    flash={<FlashMessageRender />}
                    recaptcha={
                        recaptchaEnabled ? (
                            <Reaptcha
                                ref={ref}
                                size={'invisible'}
                                sitekey={siteKey || '_invalid_key'}
                                onVerify={(response) => {
                                    setToken(response);
                                    submitForm();
                                }}
                                onExpire={() => {
                                    setSubmitting(false);
                                    setToken('');
                                }}
                            />
                        ) : null
                    }
                />
            )}
        </Formik>
    );
};

export default LoginContainer;
