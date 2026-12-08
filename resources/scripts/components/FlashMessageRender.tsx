type Props = Readonly<{
    byKey?: string;
    className?: string;
}>;

// Flash messages are now rendered globally via the shadcn-style <Toaster /> in App.tsx.
const FlashMessageRender = (_props: Props) => null;

export default FlashMessageRender;
