import CarroPaginaHomeBanner from "@/assets/jpg/CarroPaginaHomeBanner.jpg";
import DateForm from "@/components/forms/DateForm.jsx";
import ResponsiveImage from "../common/ResponsiveImage";

export const MainHomeSectionMobile = () => {
  return(
      <>
          <section className="relative min-h-[100svh] flex items-center justify-between pt-28 pb-10 px-4 sm:px-8
           font-montserrat">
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

              <div className="relative z-10 flex flex-col items-center justify-between w-full mx-auto">
                  {/* Lado izquierdo - Título y subtítulo */}
                  <div className="text-center min-w-0 ">
                      <h1 className="text-[clamp(2.5rem,12vw,5.5rem)] font-extralight text-white flex flex-col items-center pb-4">
                          <span className="block w-full text-center tracking-wider">ELITE</span>
                          <span className="block w-full text-center">DRIVE</span>
                      </h1>
                      <p className="text-base sm:text-lg text-white/90 drop-shadow-lg max-w-md pb-6">
                          Encuentra tu libertad en cada viaje
                      </p>
                  </div>
                  {/* Formulario de reserva con glassmorphism */}
                  <DateForm variant="homeMobile" />
              </div>

          </section>
      </>
  )
}
