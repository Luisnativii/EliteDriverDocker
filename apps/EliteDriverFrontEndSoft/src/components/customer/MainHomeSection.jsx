import CarroPaginaHomeBanner from '../../assets/jpg/CarroPaginaHomeBanner.jpg';
import DateForm from '../../components/forms/DateForm';
import ResponsiveImage from '../common/ResponsiveImage';

const MainHomeSection = () => {
    return (
        <section
            className="relative min-h-[100svh] pt-28 pb-12 flex items-center justify-between px-6 lg:px-12 font-montserrat"
        >
            <ResponsiveImage
                src={CarroPaginaHomeBanner}
                alt=""
                sizes="(max-width: 1023px) 120vh, 100vw"
                className="absolute inset-0 w-full h-full object-cover"
                pictureClassName="absolute inset-0 block h-full w-full"
                aria-hidden="true"
            />
            {/* Overlay para mejorar legibilidad */}
            <div className="absolute inset-0 bg-black/30"></div>

            <div className="relative z-10 flex flex-col 2xl:flex-row items-center justify-between gap-8 min-w-0 w-full max-w-7xl mx-auto">
                {/* Lado izquierdo - Título y subtítulo */}
                <div className="text-center 2xl:text-left min-w-0">
                    <h1 className="text-6xl lg:text-8xl font-extralight text-white mb-6 leading-tight">
                        <span className="block drop-shadow-2xl">ELITE</span>
                        <span className="block drop-shadow-2xl">DRIVE</span>
                    </h1>
                    <p className="text-lg lg:text-xl text-white/90 drop-shadow-lg max-w-md">
                        Encuentra tu libertad en cada viaje
                    </p>
                </div>
                {/* Formulario de reserva con glassmorphism */}
                <DateForm variant="home" />
            </div>
        </section>
    );
}

export default MainHomeSection;