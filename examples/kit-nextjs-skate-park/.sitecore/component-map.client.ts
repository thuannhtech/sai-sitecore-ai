// Client-safe component map for App Router

import { BYOCClientWrapper, NextjsContentSdkComponent, FEaaSClientWrapper } from '@sitecore-content-sdk/nextjs';
import { Form } from '@sitecore-content-sdk/nextjs';

import * as SkateShipmentMethod from 'src/components/SkateShipmentMethod/SkateShipmentMethod';
import * as SkateProductList from 'src/components/SkateProductList/SkateProductList';
import * as SkateProductGallery from 'src/components/SkateProductDetail/SkateProductGallery';
import * as SkateProductDetailTracker from 'src/components/SkateProductDetail/SkateProductDetailTracker';
import * as ProductMoreLikeThis from 'src/components/SkateProductDetail/ProductMoreLikeThis';
import * as SkatePaymentMethod from 'src/components/SkatePaymentMethod/SkatePaymentMethod';
import * as SkateBraintreePayment from 'src/components/SkatePaymentMethod/SkateBraintreePayment';
import * as SkateOrderDetail from 'src/components/SkateOrderDetail/SkateOrderDetail';
import * as SkateMyAccountInformation from 'src/components/SkateMyAccountInformation/SkateMyAccountInformation';
import * as SkateLogout from 'src/components/SkateLogout/SkateLogout';
import * as SkateLoginLayout from 'src/components/SkateLoginLayout/SkateLoginLayout';
import * as SkateContainer from 'src/components/SkateContainer/SkateContainer';
import * as SkateCheckoutStep from 'src/components/SkateCheckoutStep/SkateCheckoutStep';
import * as SkateOrderSuccess from 'src/components/SkateCheckout/SkateOrderSuccess';
import * as CheckoutScriptLoader from 'src/components/SkateCheckout/CheckoutScriptLoader';
import * as SkateMiniCart from 'src/components/SkateCart/SkateMiniCart';
import * as SkateCartToggle from 'src/components/SkateCart/SkateCartToggle';
import * as SkateCartSummary from 'src/components/SkateCart/SkateCartSummary';
import * as SkateCartItemList from 'src/components/SkateCart/SkateCartItemList';
import * as SkateCart from 'src/components/SkateCart/SkateCart';
import * as SkateAddToCartButton from 'src/components/SkateCart/SkateAddToCartButton';
import * as StartupsUpskillPage from 'src/components/sites/hkstp/startups-upskill-programme/StartupsUpskillPage';
import * as IncubationProgrammePage from 'src/components/sites/hkstp/incubation-programme/IncubationProgrammePage';
import * as SitecorePreviewSearch from 'src/components/SitecorePreviewSearch/SitecorePreviewSearch';
import * as SitecoreSearchResults from 'src/components/search/SitecoreSearchResults';
import * as ProductList from 'src/components/ProductList/ProductList';
import * as NewBannerSlider from 'src/components/NewBannerSlider/NewBannerSlider';
import * as Navigation from 'src/components/navigation/Navigation';
import * as MultiPromoItemdev from 'src/components/multi-promo/MultiPromoItem.dev';
import * as MultiPromo from 'src/components/multi-promo/MultiPromo';
import * as LanguageSwitcher from 'src/components/MenuHeader/LanguageSwitcher';
import * as HeaderSearch from 'src/components/MenuHeader/HeaderSearch';
import * as Menu from 'src/components/Menu/Menu';
import * as HomePagePersonalizedForYou from 'src/components/HomePagePersonalizedForYou/HomePagePersonalizedForYou';
import * as CustomSitecoreForm from 'src/components/forms/CustomSitecoreForm';
import * as BasicForm from 'src/components/forms/BasicForm';
import * as HkstpOfferingClient from 'src/components/common/CommonIcons/HkstpOfferingClient';
import * as CommonFaqSearch from 'src/components/common/CommonFaqSearch/CommonFaqSearch';
import * as CommonEcosystem from 'src/components/common/CommonEcosystem/CommonEcosystem';
import * as CommonComparisonTable from 'src/components/common/CommonComparisonTable/CommonComparisonTable';
import * as CommonCoIncubation from 'src/components/common/CommonCoIncubation/CommonCoIncubation';
import * as CommonBrowserCategory from 'src/components/common/CommonBrowserCategory/CommonBrowserCategory';
import * as CommonBannerCarousel from 'src/components/common/CommonBannerCarousel/CommonBannerCarousel';
import * as CommonBanner from 'src/components/common/CommonBanner/CommonBanner';
import * as CommonAccordion from 'src/components/common/CommonAccordion/CommonAccordion';
import * as Carousel from 'src/components/Carousel/Carousel';
import * as BlogListing from 'src/components/BlogListing/BlogListing';
import * as BlogDetailTracker from 'src/components/Blog/BlogDetailTracker';
import * as BannerSlider from 'src/components/BannerSlider/BannerSlider';
import * as BannerSlideItem from 'src/components/BannerSlideItem/BannerSlideItem';
import * as UserHydrator from 'src/components/AccountIndicator/UserHydrator';
import * as SkateAccountIndicator from 'src/components/AccountIndicator/SkateAccountIndicator';

export const componentMap = new Map<string, NextjsContentSdkComponent>([
  ['BYOCWrapper', BYOCClientWrapper],
  ['FEaaSWrapper', FEaaSClientWrapper],
  ['Form', Form],
  ['SkateShipmentMethod', { ...SkateShipmentMethod }],
  ['SkateProductList', { ...SkateProductList }],
  ['SkateProductGallery', { ...SkateProductGallery }],
  ['SkateProductDetailTracker', { ...SkateProductDetailTracker }],
  ['ProductMoreLikeThis', { ...ProductMoreLikeThis }],
  ['SkatePaymentMethod', { ...SkatePaymentMethod }],
  ['SkateBraintreePayment', { ...SkateBraintreePayment }],
  ['SkateOrderDetail', { ...SkateOrderDetail }],
  ['SkateMyAccountInformation', { ...SkateMyAccountInformation }],
  ['SkateLogout', { ...SkateLogout }],
  ['SkateLoginLayout', { ...SkateLoginLayout }],
  ['SkateContainer', { ...SkateContainer }],
  ['SkateCheckoutStep', { ...SkateCheckoutStep }],
  ['SkateOrderSuccess', { ...SkateOrderSuccess }],
  ['CheckoutScriptLoader', { ...CheckoutScriptLoader }],
  ['SkateMiniCart', { ...SkateMiniCart }],
  ['SkateCartToggle', { ...SkateCartToggle }],
  ['SkateCartSummary', { ...SkateCartSummary }],
  ['SkateCartItemList', { ...SkateCartItemList }],
  ['SkateCart', { ...SkateCart }],
  ['SkateAddToCartButton', { ...SkateAddToCartButton }],
  ['StartupsUpskillPage', { ...StartupsUpskillPage }],
  ['IncubationProgrammePage', { ...IncubationProgrammePage }],
  ['SitecorePreviewSearch', { ...SitecorePreviewSearch }],
  ['SitecoreSearchResults', { ...SitecoreSearchResults }],
  ['ProductList', { ...ProductList }],
  ['NewBannerSlider', { ...NewBannerSlider }],
  ['Navigation', { ...Navigation }],
  ['MultiPromoItem', { ...MultiPromoItemdev }],
  ['MultiPromo', { ...MultiPromo }],
  ['LanguageSwitcher', { ...LanguageSwitcher }],
  ['HeaderSearch', { ...HeaderSearch }],
  ['Menu', { ...Menu }],
  ['HomePagePersonalizedForYou', { ...HomePagePersonalizedForYou }],
  ['CustomSitecoreForm', { ...CustomSitecoreForm }],
  ['BasicForm', { ...BasicForm }],
  ['HkstpOfferingClient', { ...HkstpOfferingClient }],
  ['CommonFaqSearch', { ...CommonFaqSearch }],
  ['CommonEcosystem', { ...CommonEcosystem }],
  ['CommonComparisonTable', { ...CommonComparisonTable }],
  ['CommonCoIncubation', { ...CommonCoIncubation }],
  ['CommonBrowserCategory', { ...CommonBrowserCategory }],
  ['CommonBannerCarousel', { ...CommonBannerCarousel }],
  ['CommonBanner', { ...CommonBanner }],
  ['CommonAccordion', { ...CommonAccordion }],
  ['Carousel', { ...Carousel }],
  ['BlogListing', { ...BlogListing }],
  ['BlogDetailTracker', { ...BlogDetailTracker }],
  ['BannerSlider', { ...BannerSlider }],
  ['BannerSlideItem', { ...BannerSlideItem }],
  ['UserHydrator', { ...UserHydrator }],
  ['SkateAccountIndicator', { ...SkateAccountIndicator }],
]);

export default componentMap;
