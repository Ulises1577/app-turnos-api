import Header from "../components/Header";
import Footer from "../components/Footer";
import Menu from "../components/Menu";

export default function MainLayout({ children }) {
    return (
        <div 
            style={{ 
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                fontFamily: 'Arial, sans-serif'
            }}
        >
            <Header />

            <div 
                style={{ 
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'row',
                }}
            >
                <Menu />

                <main 
                    style={{ 
                        backgroundColor: '#f5f6fa',
                        flex: 1,
                        padding: '24px',
                        overflowY: 'auto'
                    }}
                >
                    {children}
                </main>
            </div>
            
            <Footer />
        </div>
    );
}