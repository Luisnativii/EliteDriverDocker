import CarroInfoPrincipal from '../../assets/jpg/CarroInfoPrincipal.jpg';
import CarroPaginaHomeBanner from '../../assets/jpg/CarroPaginaHomeBanner.jpg';
import PickupDetailOption from '../../assets/jpg/PickupDetailOption.jpg';
import SUVOptionDetailPage from '../../assets/jpg/SUVOptionDetailPage.webp';
import SedanOptionDetailMain from '../../assets/jpg/SedanOptionDetailMain.png';
import info480 from '../../assets/responsive/info-480.webp';
import info960 from '../../assets/responsive/info-960.webp';
import info1440 from '../../assets/responsive/info-1440.webp';
import info1920 from '../../assets/responsive/info-1920.webp';
import home480 from '../../assets/responsive/home-480.webp';
import home960 from '../../assets/responsive/home-960.webp';
import home1440 from '../../assets/responsive/home-1440.webp';
import home1920 from '../../assets/responsive/home-1920.webp';
import home3000 from '../../assets/responsive/home-3000.webp';
import homeMobile480 from '../../assets/responsive/home-mobile-480.webp';
import homeMobile960 from '../../assets/responsive/home-mobile-960.webp';
import pickup360 from '../../assets/responsive/pickup-360.webp';
import pickup640 from '../../assets/responsive/pickup-640.webp';
import pickup746 from '../../assets/responsive/pickup-746.webp';
import suv480 from '../../assets/responsive/suv-480.webp';
import suv960 from '../../assets/responsive/suv-960.webp';
import suv1440 from '../../assets/responsive/suv-1440.webp';
import suv1920 from '../../assets/responsive/suv-1920.webp';
import suv3000 from '../../assets/responsive/suv-3000.webp';
import sedan360 from '../../assets/responsive/sedan-360.webp';
import sedan640 from '../../assets/responsive/sedan-640.webp';
import sedan800 from '../../assets/responsive/sedan-800.webp';
import { matchesResponsiveImageSource } from '../../utils/responsiveImageSource.js';

const imageVariants = [
  {
    src: CarroInfoPrincipal,
    filename: 'CarroInfoPrincipal.jpg',
    variants: [[480, info480], [960, info960], [1440, info1440], [1920, info1920]],
  },
  {
    src: CarroPaginaHomeBanner,
    filename: 'CarroPaginaHomeBanner.jpg',
    variants: [[480, home480], [960, home960], [1440, home1440], [1920, home1920], [3000, home3000]],
    mobileVariants: [[480, homeMobile480], [960, homeMobile960]],
  },
  {
    src: PickupDetailOption,
    filename: 'PickupDetailOption.jpg',
    variants: [[360, pickup360], [640, pickup640], [746, pickup746]],
  },
  {
    src: SUVOptionDetailPage,
    filename: 'SUVOptionDetailPage.webp',
    variants: [[480, suv480], [960, suv960], [1440, suv1440], [1920, suv1920], [3000, suv3000]],
  },
  {
    src: SedanOptionDetailMain,
    filename: 'SedanOptionDetailMain.png',
    variants: [[360, sedan360], [640, sedan640], [800, sedan800]],
  },
];

const ResponsiveImage = ({
  src,
  sizes,
  pictureClassName = 'block w-full h-full',
  ...imageProps
}) => {
  const image = imageVariants.find(({ src: originalSrc, filename }) => (
    matchesResponsiveImageSource(
      src,
      originalSrc,
      filename,
      typeof window === 'undefined' ? '' : window.location.origin
    )
  ));
  const variants = image?.variants;

  if (!variants) {
    return <img src={src} {...imageProps} />;
  }

  return (
    <picture className={pictureClassName}>
      {image.mobileVariants && (
        <source
          type="image/webp"
          media="(max-width: 1023px)"
          srcSet={image.mobileVariants.map(([width, url]) => `${url} ${width}w`).join(', ')}
          sizes={sizes}
        />
      )}
      <source
        type="image/webp"
        srcSet={variants.map(([width, url]) => `${url} ${width}w`).join(', ')}
        sizes={sizes}
      />
      <img src={src} {...imageProps} />
    </picture>
  );
};

export default ResponsiveImage;
