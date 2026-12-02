import Header from "../components/Header";
import Footer from "../components/Footer";
import Menu from "../components/Menu";

export default function MainLayout({ children }) {
    return (
        <div className="min-h-screen bg-onyx text-smoke font-inter antialiased flex flex-col selection:bg-autumn selection:text-smoke">
            <Header />

            <div className="flex-1 flex flex-col lg:flex-row">
                <Menu />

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