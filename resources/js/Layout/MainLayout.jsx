import { Head, Link } from '@inertiajs/react';
import { enqueueSnackbar, SnackbarProvider } from 'notistack';
import { useEffect } from 'react';
import ErrorDialog from './ErrorDialog';
import SuccessDialog from './SuccessDialog';

export default function MainLayout(page) {
    useEffect(() => {
        if (page.props.notistack) {
            enqueueSnackbar(page.props.notistack[1], { variant: page.props.notistack[0] });
        }
    }, [page.props.notistack])

    const isMaintenance = !!page.props.maintenance;

    return <SnackbarProvider>
        <Head title="Associazione Alumni Scuola Galileiana" />
        <div className={"flex flex-col md:flex-row w-full items-center px-8 py-2 text-header-tx " + (isMaintenance ? "bg-red-500" : "bg-header-bg")}>
            <a href={route('main')} className="grow-0 w-full md:w-1/3">
                <h6 className="text-xl md:text-2xl underline">Associazione Alumni Scuola Galileiana</h6>
            </a>
            <span className="grow"></span>
            {isMaintenance ? <h6 className="text-xl md:text-4xl">Manutenzione</h6> : <span className="separator"></span>}
            <span className="grow"></span>
            <Link href={route('home')} className="grow-0 w-full md:w-1/3 self-stretch bg-no-repeat bg-contain bg-right flex flex-row-reverse items-center gap-4">
                <img src={import.meta.env.VITE_ASSET_URL + "/assets/logo_contrast.svg"} className="h-full max-h-[3rem]" />
                <h6 className="text-lg md:text-xl underline italic">Portale soci</h6>
            </Link>
        </div>
        <div className="flex flex-col items-center w-full p-8">
            {page}
        </div>
        {page.props.errorsDialogs && (Array.isArray( page.props.errorsDialogs ) ? page.props.errorsDialogs.map(inside => <ErrorDialog inside={inside} key={Math.random()} />) : <ErrorDialog inside={page.props.errorsDialogs} key={Math.random()} />)}
        {page.props.successDialogs && (Array.isArray( page.props.successDialogs ) ? page.props.successDialogs.map(inside => <SuccessDialog inside={inside} key={Math.random()} />) : <SuccessDialog inside={page.props.successDialogs} key={Math.random()} />)}
    </SnackbarProvider>
}