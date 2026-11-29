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
                fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
                backgroundColor: '#F0F1D9',
                color: '#2C2A21'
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
                        backgroundColor: '#F0F1D9',
                        flex: 1,
                        padding: '28px',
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