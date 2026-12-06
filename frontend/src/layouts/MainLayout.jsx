import Header from "../components/Header";
import Footer from "../components/Footer";
import Menu from "../components/Menu";
import useApi from "../services/useApi";

export default function MainLayout({ children }) {
    const { currentUser } = useApi();
    const showSidebar = currentUser?.role === 'admin' || currentUser?.role === 'barber';

    return (
        <div className="min-h-screen bg-onyx text-smoke font-inter antialiased flex flex-col selection:bg-autumn selection:text-smoke">
            {!showSidebar && <Header />}

            <div className="flex-1 flex flex-col lg:flex-row">
                {showSidebar && <Menu />}

                <main className="flex-1 bg-onyx px-4 sm:px-8 lg:px-10 py-6 sm:py-8 overflow-y-auto">
                    <div className="max-w-[1440px] mx-auto w-full">
                        {children}
                    </div>
                </main>
            </div>

            <Footer />
        </div>
    );
}