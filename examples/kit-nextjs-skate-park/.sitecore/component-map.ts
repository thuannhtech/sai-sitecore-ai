// Below are built-in components that are available in the app, it's recommended to keep them as is

import { BYOCServerWrapper, NextjsContentSdkComponent, FEaaSServerWrapper } from '@sitecore-content-sdk/nextjs';
import { Form } from '@sitecore-content-sdk/nextjs';

// end of built-in components
import * as ProductCard from 'src/components/ProductCard';
import * as TitleAndText from 'src/components/TitleAndText/TitleAndText';
import * as Title from 'src/components/title/Title';
import * as SkateShipmentMethod from 'src/components/SkateShipmentMethod/SkateShipmentMethod';
import * as SkateProductList from 'src/components/SkateProductList/SkateProductList';
import * as SkateProductGallery from 'src/components/SkateProductDetail/SkateProductGallery';
import * as SkateProductDetailTracker from 'src/components/SkateProductDetail/SkateProductDetailTracker';
import * as SkateProductDetail from 'src/components/SkateProductDetail/SkateProductDetail';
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
import * as SkateCheckout from 'src/components/SkateCheckout/SkateCheckout';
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
import * as RowSplitter from 'src/components/row-splitter/RowSplitter';
import * as RichText from 'src/components/rich-text/RichText';
import * as Promo from 'src/components/promo/Promo';
import * as ProductList from 'src/components/ProductList/ProductList';
import * as index from 'src/components/ProductList/index';
import * as PartialDesignDynamicPlaceholder from 'src/components/partial-design-dynamic-placeholder/PartialDesignDynamicPlaceholder';
import * as PageContent from 'src/components/page-content/PageContent';
import * as NextMenuHeader from 'src/components/NextMenuHeaderBar/NextMenuHeader';
import * as NextMenuHeaderBar from 'src/components/NextMenuHeader/NextMenuHeaderBar';
import * as NewBannerSlider from 'src/components/NewBannerSlider/NewBannerSlider';
import * as Navigation from 'src/components/navigation/Navigation';
import * as MultiPromoItemdev from 'src/components/multi-promo/MultiPromoItem.dev';
import * as MultiPromo from 'src/components/multi-promo/MultiPromo';
import * as multipromoprops from 'src/components/multi-promo/multi-promo.props';
import * as multipromoMultiPromo2Block from 'src/components/multi-promo/multi-promo.MultiPromo2Block';
import * as MenuHeaderSitecoreAiGeneratedVariant from 'src/components/MenuHeader/MenuHeader.SitecoreAiGeneratedVariant';
import * as MenuHeader from 'src/components/MenuHeader/MenuHeader';
import * as LanguageSwitcher from 'src/components/MenuHeader/LanguageSwitcher';
import * as HeaderSearch from 'src/components/MenuHeader/HeaderSearch';
import * as Menu from 'src/components/Menu/Menu';
import * as LinkList from 'src/components/link-list/LinkList';
import * as Image from 'src/components/image/Image';
import * as HomePagePersonalizedForYou from 'src/components/HomePagePersonalizedForYou/HomePagePersonalizedForYou';
import * as GenericPromo from 'src/components/GenericPromo/GenericPromo';
import * as CustomSitecoreForm from 'src/components/forms/CustomSitecoreForm';
import * as BasicForm from 'src/components/forms/BasicForm';
import * as FooterNavigationColumn from 'src/components/Footer/FooterNavigationColumn';
import * as Footer from 'src/components/Footer/Footer';
import * as footerprops from 'src/components/Footer/footer.props';
import * as ContentBlock from 'src/components/content-block/ContentBlock';
import * as Container from 'src/components/container/Container';
import * as CommonSupportIcons from 'src/components/common/CommonSupportIcons/CommonSupportIcons';
import * as CommonPromo from 'src/components/common/CommonPromo/CommonPromo';
import * as HkstpOfferingClient from 'src/components/common/CommonIcons/HkstpOfferingClient';
import * as CommonIcons from 'src/components/common/CommonIcons/CommonIcons';
import * as CommonFaqSearch from 'src/components/common/CommonFaqSearch/CommonFaqSearch';
import * as CommonEcosystem from 'src/components/common/CommonEcosystem/CommonEcosystem';
import * as CommonComparisonTable from 'src/components/common/CommonComparisonTable/CommonComparisonTable';
import * as CommonCoIncubation from 'src/components/common/CommonCoIncubation/CommonCoIncubation';
import * as CommonBrowserCategory from 'src/components/common/CommonBrowserCategory/CommonBrowserCategory';
import * as CommonBannerCarousel from 'src/components/common/CommonBannerCarousel/CommonBannerCarousel';
import * as CommonBanner from 'src/components/common/CommonBanner/CommonBanner';
import * as CommonBackgroundPromo from 'src/components/common/CommonBackgroundPromo/CommonBackgroundPromo';
import * as CommonAccordion from 'src/components/common/CommonAccordion/CommonAccordion';
import * as ColumnSplitter from 'src/components/column-splitter/ColumnSplitter';
import * as Carousel from 'src/components/Carousel/Carousel';
import * as BlogListingtypes from 'src/components/BlogListing/BlogListing.types';
import * as BlogListing from 'src/components/BlogListing/BlogListing';
import * as BlogDetailTracker from 'src/components/Blog/BlogDetailTracker';
import * as BlogDetailtypes from 'src/components/Blog/BlogDetail.types';
import * as BlogDetail from 'src/components/Blog/BlogDetail';
import * as BannerSlider from 'src/components/BannerSlider/BannerSlider';
import * as BannerSlideItem from 'src/components/BannerSlideItem/BannerSlideItem';
import * as BannerImage from 'src/components/BannerImage/BannerImage';
import * as UserHydrator from 'src/components/AccountIndicator/UserHydrator';
import * as SkateAccountIndicator from 'src/components/AccountIndicator/SkateAccountIndicator';
import * as AccountActivationStatus from 'src/components/AccountActivationStatus/AccountActivationStatus';

export const componentMap = new Map<string, NextjsContentSdkComponent>([
  ['BYOCWrapper', BYOCServerWrapper],
  ['FEaaSWrapper', FEaaSServerWrapper],
  ['Form', { ...Form, componentType: 'client' }],
  ['ProductCard', { ...ProductCard }],
  ['TitleAndText', { ...TitleAndText }],
  ['Title', { ...Title }],
  ['SkateShipmentMethod', { ...SkateShipmentMethod, componentType: 'client' }],
  ['SkateProductList', { ...SkateProductList, componentType: 'client' }],
  ['SkateProductGallery', { ...SkateProductGallery, componentType: 'client' }],
  ['SkateProductDetailTracker', { ...SkateProductDetailTracker, componentType: 'client' }],
  ['SkateProductDetail', { ...SkateProductDetail }],
  ['ProductMoreLikeThis', { ...ProductMoreLikeThis, componentType: 'client' }],
  ['SkatePaymentMethod', { ...SkatePaymentMethod, componentType: 'client' }],
  ['SkateBraintreePayment', { ...SkateBraintreePayment, componentType: 'client' }],
  ['SkateOrderDetail', { ...SkateOrderDetail, componentType: 'client' }],
  ['SkateMyAccountInformation', { ...SkateMyAccountInformation, componentType: 'client' }],
  ['SkateLogout', { ...SkateLogout, componentType: 'client' }],
  ['SkateLoginLayout', { ...SkateLoginLayout, componentType: 'client' }],
  ['SkateContainer', { ...SkateContainer, componentType: 'client' }],
  ['SkateCheckoutStep', { ...SkateCheckoutStep, componentType: 'client' }],
  ['SkateOrderSuccess', { ...SkateOrderSuccess, componentType: 'client' }],
  ['SkateCheckout', { ...SkateCheckout }],
  ['CheckoutScriptLoader', { ...CheckoutScriptLoader, componentType: 'client' }],
  ['SkateMiniCart', { ...SkateMiniCart, componentType: 'client' }],
  ['SkateCartToggle', { ...SkateCartToggle, componentType: 'client' }],
  ['SkateCartSummary', { ...SkateCartSummary, componentType: 'client' }],
  ['SkateCartItemList', { ...SkateCartItemList, componentType: 'client' }],
  ['SkateCart', { ...SkateCart, componentType: 'client' }],
  ['SkateAddToCartButton', { ...SkateAddToCartButton, componentType: 'client' }],
  ['StartupsUpskillPage', { ...StartupsUpskillPage, componentType: 'client' }],
  ['IncubationProgrammePage', { ...IncubationProgrammePage, componentType: 'client' }],
  ['SitecorePreviewSearch', { ...SitecorePreviewSearch, componentType: 'client' }],
  ['SitecoreSearchResults', { ...SitecoreSearchResults, componentType: 'client' }],
  ['RowSplitter', { ...RowSplitter }],
  ['RichText', { ...RichText }],
  ['Promo', { ...Promo }],
  ['ProductList', { ...ProductList, componentType: 'client' }],
  ['index', { ...index }],
  ['PartialDesignDynamicPlaceholder', { ...PartialDesignDynamicPlaceholder }],
  ['PageContent', { ...PageContent }],
  ['NextMenuHeader', { ...NextMenuHeader }],
  ['NextMenuHeaderBar', { ...NextMenuHeaderBar }],
  ['NewBannerSlider', { ...NewBannerSlider, componentType: 'client' }],
  ['Navigation', { ...Navigation, componentType: 'client' }],
  ['MultiPromoItem', { ...MultiPromoItemdev }],
  ['MultiPromo', { ...MultiPromo, componentType: 'client' }],
  ['multi-promo', { ...multipromoprops, ...multipromoMultiPromo2Block }],
  ['MenuHeader', { ...MenuHeaderSitecoreAiGeneratedVariant, ...MenuHeader }],
  ['LanguageSwitcher', { ...LanguageSwitcher, componentType: 'client' }],
  ['HeaderSearch', { ...HeaderSearch, componentType: 'client' }],
  ['Menu', { ...Menu, componentType: 'client' }],
  ['LinkList', { ...LinkList }],
  ['Image', { ...Image }],
  ['HomePagePersonalizedForYou', { ...HomePagePersonalizedForYou, componentType: 'client' }],
  ['GenericPromo', { ...GenericPromo }],
  ['CustomSitecoreForm', { ...CustomSitecoreForm, componentType: 'client' }],
  ['BasicForm', { ...BasicForm, componentType: 'client' }],
  ['FooterNavigationColumn', { ...FooterNavigationColumn }],
  ['Footer', { ...Footer }],
  ['footer', { ...footerprops }],
  ['ContentBlock', { ...ContentBlock }],
  ['Container', { ...Container }],
  ['CommonSupportIcons', { ...CommonSupportIcons }],
  ['CommonPromo', { ...CommonPromo }],
  ['HkstpOfferingClient', { ...HkstpOfferingClient, componentType: 'client' }],
  ['CommonIcons', { ...CommonIcons }],
  ['CommonFaqSearch', { ...CommonFaqSearch, componentType: 'client' }],
  ['CommonEcosystem', { ...CommonEcosystem, componentType: 'client' }],
  ['CommonComparisonTable', { ...CommonComparisonTable, componentType: 'client' }],
  ['CommonCoIncubation', { ...CommonCoIncubation, componentType: 'client' }],
  ['CommonBrowserCategory', { ...CommonBrowserCategory, componentType: 'client' }],
  ['CommonBannerCarousel', { ...CommonBannerCarousel, componentType: 'client' }],
  ['CommonBanner', { ...CommonBanner, componentType: 'client' }],
  ['CommonBackgroundPromo', { ...CommonBackgroundPromo }],
  ['CommonAccordion', { ...CommonAccordion, componentType: 'client' }],
  ['ColumnSplitter', { ...ColumnSplitter }],
  ['Carousel', { ...Carousel, componentType: 'client' }],
  ['BlogListing', { ...BlogListingtypes, ...BlogListing, componentType: 'client' }],
  ['BlogDetailTracker', { ...BlogDetailTracker, componentType: 'client' }],
  ['BlogDetail', { ...BlogDetailtypes, ...BlogDetail }],
  ['BannerSlider', { ...BannerSlider, componentType: 'client' }],
  ['BannerSlideItem', { ...BannerSlideItem, componentType: 'client' }],
  ['BannerImage', { ...BannerImage }],
  ['UserHydrator', { ...UserHydrator, componentType: 'client' }],
  ['SkateAccountIndicator', { ...SkateAccountIndicator, componentType: 'client' }],
  ['AccountActivationStatus', { ...AccountActivationStatus }],
]);

export default componentMap;
