import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, Menu, X, Heart, MessageCircle, ShieldCheck, Truck, Star, ChevronLeft, ChevronRight, Home } from 'lucide-react';
import { categories, products } from './products';

const WHATSAPP_NUMBER = '2348062456234';
const slides = [
  { theme: 'wellness', eyebrow: 'HEALTH & WELLNESS', title: 'Small steps.\nStronger wellbeing.', text: 'Discover supplements and everyday wellness essentials, thoughtfully selected for your routine.', image: '/images/wellness-products.webp', detailImage: '/images/centrum-silver.webp', visualCaption: 'Everyday wellness', detailCaption: 'Vitamins & essentials', action: 'Explore supplements', category: 'health' },
  { theme: 'vitamins', eyebrow: 'VITAMINS FOR MEN & WOMEN', title: 'Find your daily\nbalance.', text: 'Explore multivitamins for him and her, with familiar favourites for every day.', image: '/images/siens-multivitamins.webp', detailImage: '/images/nature-made-multivitamins-enhanced.png', visualCaption: 'Daily multivitamins', detailCaption: 'Men & women', action: 'Shop multivitamins', category: 'health' },
  { theme: 'baby', eyebrow: 'BABY CARE ESSENTIALS', title: 'Gentle picks\nfor little ones.', text: 'Shop baby care and everyday essentials, thoughtfully chosen for little routines.', image: '/images/baby-care-products.webp', detailImage: '/images/baby-care-range.png', visualCaption: 'Little ones, cared for', detailCaption: 'Baby care essentials', action: 'Shop baby care', category: 'baby' },
  { theme: 'beauty', eyebrow: 'BEAUTY & PERSONAL CARE', title: 'Feel your best,\nevery day.', text: 'Explore fragrances and personal-care favourites for a routine that feels like you.', image: '/images/perfume-selection.webp', detailImage: '/images/body-mists.webp', visualCaption: 'A little everyday luxury', detailCaption: 'Fragrance & care', action: 'Explore beauty', category: 'beauty' },
];

function whatsappLink(productName = '') {
  const message = productName
    ? `Hello MOO'S Health & Lifestyle Ventures, I would like to enquire about ${productName}. Please share the price and delivery details.`
    : `Hello MOO'S Health & Lifestyle Ventures, I would like to make an enquiry.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

const productImageFiles = new Map();

function productPageUrl(product) {
  return new URL(`/products/${product.id}`, window.location.origin).href;
}

function productImageUrl(product) {
  return new URL(product.image, window.location.origin).href;
}

function productEnquiryMessage(product, includeImageUrl = false) {
  const lines = [
    'Hello MOOS Health & Lifestyle Ventures,',
    '',
    `I would like to enquire about ${product.name}.`,
    '',
    'Please share the current price, availability and delivery details.',
    '',
    `Product page: ${productPageUrl(product)}`,
  ];

  if (includeImageUrl) lines.push(`Product image: ${productImageUrl(product)}`);
  lines.push('', 'Thank you.');
  return lines.join('\n');
}

function productWhatsAppLink(product) {
  const message = productEnquiryMessage(product, true);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function getProductImageFile(product) {
  const cachedFile = productImageFiles.get(product.image);
  if (cachedFile) return cachedFile;

  const imageUrl = productImageUrl(product);
  const fileName = imageUrl.split('/').pop() || `${product.id}.jpg`;
  const filePromise = fetch(imageUrl)
    .then(response => {
      if (!response.ok) throw new Error(`Could not load product image: ${response.status}`);
      return response.blob();
    })
    .then(blob => {
      const extension = fileName.split('.').pop()?.toLowerCase();
      const type = blob.type || (extension === 'png' ? 'image/png' : extension === 'webp' ? 'image/webp' : 'image/jpeg');
      if (!type.startsWith('image/')) throw new Error('The product image has an unsupported file type.');
      return new File([blob], fileName, { type });
    })
    .catch(error => {
      productImageFiles.delete(product.image);
      throw error;
    });

  productImageFiles.set(product.image, filePromise);
  return filePromise;
}

async function handleProductEnquiry(event, product) {
  if (
    !window.isSecureContext
    || typeof navigator.share !== 'function'
    || typeof navigator.canShare !== 'function'
    || typeof File === 'undefined'
  ) return;

  event.preventDefault();
  try {
    const file = await getProductImageFile(product);
    if (!navigator.canShare({ files: [file] })) {
      window.location.assign(productWhatsAppLink(product));
      return;
    }

    await navigator.share({
      files: [file],
      title: product.name,
      text: productEnquiryMessage(product),
    });
  } catch (error) {
    if (error?.name === 'AbortError') return;
    console.error('Product image sharing failed; opening the WhatsApp enquiry instead.', error);
    window.location.assign(productWhatsAppLink(product));
  }
}

function routeFromLocation() {
  const { pathname, searchParams } = new URL(window.location.href);
  const productMatch = pathname.match(/^\/products\/(p\d{2})\/?$/);
  if (productMatch) return { page: 'product', productId: productMatch[1] };

  if (pathname === '/catalogue' || pathname === '/catalogue/') {
    const requestedCategory = searchParams.get('category') || 'all';
    const category = categories.some(item => item.id === requestedCategory) ? requestedCategory : 'all';
    return { page: 'catalogue', category };
  }

  const policyMatch = pathname.match(/^\/policy\/(privacy|returns|shipping|terms)\/?$/);
  if (policyMatch) return { page: 'policy', policy: policyMatch[1] };

  if (pathname === '/' || pathname === '') {
    const anchor = window.location.hash.slice(1);
    return { page: 'home', anchor: ['categories', 'about', 'contact'].includes(anchor) ? anchor : '' };
  }

  return { page: 'notFound' };
}

function Header({ onSearch, navigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const go = (page, category) => { navigate(page, category); setMenuOpen(false); };
  return <header className="site-header">
    <div className="topline">Health • Baby • Beauty • Accessories <span>Delivering across Nigeria</span></div>
    <div className="nav-wrap">
      <button className="brand brand-button" onClick={() => go('home')} aria-label="MOO'S home"><img src="/images/moos-approved-logo.png" alt="MOO'S Health & Lifestyle Ventures" /></button>
      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
        <button onClick={() => go('home')}>Home</button>
        <button onClick={() => go('home', 'categories')}>Categories</button>
        <button onClick={() => go('catalogue', 'all')}>All Products</button>
        <button onClick={() => go('home', 'about')}>About Us</button>
        <button onClick={() => go('home', 'contact')}>Contact</button>
      </nav>
      <div className="nav-actions">
        <button className="icon-btn" aria-label="Search products" onClick={() => {go('catalogue', 'all'); setTimeout(onSearch, 50);}}><Search size={19}/></button>
        <a className="nav-whatsapp" href={whatsappLink()} target="_blank" rel="noreferrer"><MessageCircle size={16}/> WhatsApp</a>
        <button className="icon-btn menu-toggle" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
      </div>
    </div>
  </header>;
}

function ProductCard({ product, navigate, stretchedLink = false }) {
  const productPath = `/products/${product.id}`;
  const openProduct = (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate('product', product.id);
  };

  return <article className={`product-card${stretchedLink ? ' related-product-card' : ''}`}>
    <a className="product-image" href={productPath} onClick={openProduct} aria-label={`View ${product.name} details`}>
      <img src={product.image} alt={product.name} loading="lazy"/>
      <span className="stock-pill">View product details</span>
    </a>
    <div className="product-info">
      <span className="eyebrow">{categories.find(c => c.id === product.category)?.name}</span>
      <h3><a className="product-title-link" href={productPath} onClick={openProduct}>{product.name}</a></h3>
      <p>{product.description}</p>
      <a className="text-link" href={productWhatsAppLink(product)} onClick={event => handleProductEnquiry(event, product)} target="_blank" rel="noreferrer">Enquire on WhatsApp <ArrowRight size={15}/></a>
    </div>
  </article>;
}

function Footer({ navigate }) {
  return <footer className="footer">
    <img className="footer-logo" src="/images/moos-approved-logo.png" alt="MOO'S Health & Lifestyle Ventures" />
    <p>Health • Baby • Beauty • Accessories</p>
    <nav className="footer-policies" aria-label="Policies">
      <button onClick={() => navigate('policy', 'privacy')}>Privacy Policy</button>
      <button onClick={() => navigate('policy', 'returns')}>Return & Refund Policy</button>
      <button onClick={() => navigate('policy', 'shipping')}>Shipping Policy</button>
      <button onClick={() => navigate('policy', 'terms')}>Terms of Service</button>
    </nav>
    <span>© {new Date().getFullYear()} MOO'S Health & Lifestyle Ventures. All rights reserved.</span>
  </footer>;
}

function Catalogue({ activeCategory, setActiveCategory, query, setQuery, navigate }) {
  const filtered = useMemo(() => products.filter(p => {
    const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
    const matchesQuery = `${p.name} ${p.description}`.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  }), [activeCategory, query]);
  return <main className="catalogue-page">
    <section className="catalogue-intro"><span className="kicker">THE MOO'S COLLECTION</span><h1>Explore our <em>products.</em></h1><p>Browse the full collection and contact us for current prices, availability and delivery details.</p></section>
    <section className="section catalogue-main">
      <div className="catalogue-controls">
        <div className="filter-tabs"><button className={activeCategory === 'all' ? 'active' : ''} onClick={() => setActiveCategory('all')}>All products</button>{categories.map(c => <button key={c.id} className={activeCategory === c.id ? 'active' : ''} onClick={() => setActiveCategory(c.id)}>{c.name}</button>)}</div>
        <label className="search-box"><Search size={17}/><input id="product-search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products..." /></label>
      </div>
      {filtered.length ? <div className="product-grid">{filtered.map(p => <ProductCard key={p.id} product={p} navigate={navigate}/>)}</div> : <div className="empty-state">No products match that search. Try another term.</div>}
      <p className="catalogue-note">Product selection and availability may change. Please confirm details with us before ordering.</p>
    </section>
  </main>;
}

function ProductDetail({ product, navigate }) {
  if (!product) {
    return <main className="product-not-found">
      <span className="kicker">MOO'S COLLECTION</span>
      <h1>Product not found</h1>
      <p>That product page is unavailable. Browse the catalogue to explore our current selection.</p>
      <button className="btn btn-primary" onClick={() => navigate('catalogue', 'all')}>Back to catalogue <ArrowRight size={16}/></button>
    </main>;
  }

  const category = categories.find(item => item.id === product.category);
  const relatedProducts = products.filter(item => item.category === product.category && item.id !== product.id).slice(0, 4);

  return <main className="product-detail-page">
    <div className="product-detail-shell">
      <nav className="product-breadcrumb" aria-label="Breadcrumb">
        <button onClick={() => navigate('home')}>Home</button>
        <span aria-hidden="true">/</span>
        <button onClick={() => navigate('catalogue', product.category)}>Catalogue</button>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <section className="product-detail-layout">
        <div className="product-detail-visual">
          <img src={product.image} alt={product.name}/>
        </div>
        <div className="product-detail-content">
          <span className="product-detail-category">{category?.name}</span>
          <h1>{product.name}</h1>
          <p className="product-detail-description">{product.description}</p>
          {product.highlights?.length > 0 && <section className="product-highlights" aria-labelledby="product-highlights-title">
            <h2 id="product-highlights-title">Product Highlights</h2>
            <ul>
              {product.highlights.map(({ label, value }) => <li key={`${label}-${value}`}><span>{label}</span><strong>{value}</strong></li>)}
            </ul>
          </section>}
          <div className="product-detail-availability">
            <span className="availability-dot" aria-hidden="true"/>
            <span><small>Availability</small><strong>Contact us to confirm availability</strong></span>
          </div>
          <a className="btn btn-primary product-detail-enquiry" href={productWhatsAppLink(product)} onClick={event => handleProductEnquiry(event, product)} target="_blank" rel="noreferrer">
            <MessageCircle size={17}/> Enquire on WhatsApp
          </a>
          <button className="product-detail-back" onClick={() => navigate('catalogue', product.category)}>
            <ChevronLeft size={16}/> Back to catalogue
          </button>
        </div>
      </section>
    </div>

    {relatedProducts.length > 0 && <section className="section related-products">
      <div className="section-heading">
        <div><span className="kicker">EXPLORE THE COLLECTION</span><h2>Related <em>products.</em></h2></div>
        <p>Discover more from {category?.name}.</p>
      </div>
      <div className="product-grid">{relatedProducts.map(item => <ProductCard key={item.id} product={item} navigate={navigate} stretchedLink/>)}</div>
    </section>}
  </main>;
}

const policyContent = {
  privacy: { title: 'Privacy Policy', body: 'MOO’S Health & Lifestyle Ventures respects your privacy. When you contact us, we may receive the contact details and information you choose to share so we can respond to your enquiry and assist with orders. We do not ask you to submit payment-card details through this website. Please contact us if you have questions about the information you have shared.' },
  returns: { title: 'Return & Refund Policy', body: 'Please contact MOO’S Health & Lifestyle Ventures as soon as possible if an item arrives damaged, incorrect or not as described. Share your order details and clear photographs where relevant so our team can review the issue and explain the available resolution. Return eligibility and any refund or exchange will be confirmed with you before you send an item back.' },
  shipping: { title: 'Shipping Policy', body: 'We aim to deliver across Nigeria. Delivery availability, fees and estimated timelines depend on your location and the items ordered. Please contact us on WhatsApp to confirm the delivery cost and expected timeframe before completing your order.' },
  terms: { title: 'Terms of Service', body: 'Product images and descriptions are provided to help customers browse our range. Product availability, packaging, prices and specifications may change and should be confirmed with our team before ordering. Placing an enquiry does not confirm an order until availability, price and delivery arrangements have been agreed.' },
};

export default function App() {
  const [initialRoute] = useState(() => routeFromLocation());
  const [page, setPage] = useState(initialRoute.page);
  const [policy, setPolicy] = useState(initialRoute.policy || 'privacy');
  const [activeCategory, setActiveCategory] = useState(initialRoute.category || 'all');
  const [query, setQuery] = useState('');
  const [slide, setSlide] = useState(0);
  const [menuAnchor, setMenuAnchor] = useState(initialRoute.anchor || '');
  const [productId, setProductId] = useState(initialRoute.productId || '');
  const [mobileWhatsAppObscured, setMobileWhatsAppObscured] = useState(() => window.innerWidth <= 700);

  const navigate = (nextPage, destination = 'all') => {
    let nextUrl = '/';

    if (nextPage === 'policy') {
      setPolicy(destination);
      setPage('policy');
      setProductId('');
      setMenuAnchor('');
      nextUrl = `/policy/${destination}`;
    } else if (nextPage === 'product') {
      setProductId(destination);
      setPage('product');
      setMenuAnchor('');
      nextUrl = `/products/${destination}`;
    } else if (nextPage === 'catalogue') {
      const category = categories.some(item => item.id === destination) ? destination : 'all';
      setActiveCategory(category);
      setProductId('');
      setPage('catalogue');
      setMenuAnchor('');
      nextUrl = category === 'all' ? '/catalogue' : `/catalogue?category=${encodeURIComponent(category)}`;
    } else {
      const anchor = ['categories', 'about', 'contact'].includes(destination) ? destination : '';
      setPage('home');
      setProductId('');
      setMenuAnchor(anchor);
      nextUrl = anchor ? `/#${anchor}` : '/';
    }

    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (currentUrl !== nextUrl) window.history.pushState({}, '', nextUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectCatalogueCategory = (requestedCategory) => {
    const category = categories.some(item => item.id === requestedCategory) ? requestedCategory : 'all';
    setActiveCategory(category);
    if (page === 'catalogue') {
      const nextUrl = category === 'all' ? '/catalogue' : `/catalogue?category=${encodeURIComponent(category)}`;
      window.history.replaceState({}, '', nextUrl);
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      const route = routeFromLocation();
      setPage(route.page);
      setPolicy(route.policy || 'privacy');
      setActiveCategory(route.category || 'all');
      setProductId(route.productId || '');
      setMenuAnchor(route.anchor || '');
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    let frame = 0;
    const importantRegions = '.hero-slider,.benefit-strip,.product-grid,.category-grid,.explore-band,.about-band,.review-callout,.contact-section,.catalogue-intro,.catalogue-controls,.product-detail-layout,.related-products,.policy-content,.footer';
    const updateVisibility = () => {
      if (window.innerWidth > 700) {
        setMobileWhatsAppObscured(false);
        return;
      }

      const floatingButton = document.querySelector('.floating-whatsapp');
      if (!floatingButton) return;
      const buttonRect = floatingButton.getBoundingClientRect();
      const overlapsContent = Array.from(document.querySelectorAll(importantRegions)).some(region => {
        const style = window.getComputedStyle(region);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
        const rect = region.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 &&
          rect.left < buttonRect.right && rect.right > buttonRect.left &&
          rect.top < buttonRect.bottom && rect.bottom > buttonRect.top;
      });

      setMobileWhatsAppObscured(overlapsContent);
    };
    const scheduleUpdate = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(updateVisibility);
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    scheduleUpdate();

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [page, activeCategory, query]);

  const currentProduct = products.find(product => product.id === productId);

  useEffect(() => {
    document.title = page === 'product' && currentProduct
      ? `${currentProduct.name} | MOO'S Health & Lifestyle Ventures`
      : page === 'product' || page === 'notFound'
        ? `Product not found | MOO'S Health & Lifestyle Ventures`
        : `MOO'S Health & Lifestyle Ventures`;
  }, [page, currentProduct]);

  useEffect(() => {
    if (page !== 'home') return;
    const timer = setInterval(() => setSlide(current => (current + 1) % slides.length), 5500);
    return () => clearInterval(timer);
  }, [page]);

  useEffect(() => {
    if (page === 'home' && menuAnchor) {
      const el = document.getElementById(menuAnchor);
      if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
      setMenuAnchor('');
    }
  }, [page, menuAnchor]);

  const openCategory = (category) => navigate('catalogue', category);
  const featuredProducts = products.filter(p => p.category === 'health').slice(0, 4);

  return <>
    <Header onSearch={() => document.getElementById('product-search')?.focus()} navigate={navigate}/>
    {page === 'home' && <main id="home">
      <section className="hero-slider" aria-label="Featured collections">
        {slides.map((item, index) => <div key={item.image} className={`hero-slide hero-slide-${item.theme} ${index === slide ? 'active' : ''}`} aria-hidden={index !== slide}>
          <div className="hero-content">
            <div className="hero-slide-copy">
              <span className="hero-kicker" aria-label={`MOO'S COLLECTION / 0${index + 1} ${item.eyebrow}`}><span>MOO'S COLLECTION / 0{index + 1}</span>{item.eyebrow}</span>
              <h1>{item.title.split('\n').map((line,i)=><span key={i}>{line}{i===0 && <br/>}</span>)}</h1>
              <p>{item.text}</p>
              <button className="btn hero-cta" onClick={() => openCategory(item.category)}>{item.action} <ArrowRight size={17}/></button>
              <span className="hero-copy-note"><span/>Thoughtfully selected for everyday living</span>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <div className="hero-photo-frame">
                <img className="hero-slide-image" src={item.image} alt="" fetchPriority={index === 0 ? 'high' : 'auto'} />
                <span className="hero-photo-caption"><small>THE MOO'S EDIT</small><strong>{item.visualCaption}</strong></span>
              </div>
              <span className="hero-art-index">0{index + 1}<i/>04</span>
            </div>
          </div>
        </div>)}
        <button className="slider-arrow slider-prev" aria-label="Previous banner" onClick={() => setSlide((slide + slides.length - 1) % slides.length)}><ChevronLeft/></button>
        <button className="slider-arrow slider-next" aria-label="Next banner" onClick={() => setSlide((slide + 1) % slides.length)}><ChevronRight/></button>
        <div className="slider-dots">{slides.map((s,i)=><button key={s.image} aria-label={`Show banner ${i+1}`} className={i===slide?'active':''} onClick={()=>setSlide(i)}/>)}</div>
        <div className="slider-counter">0{slide+1} <span>/ 0{slides.length}</span></div>
      </section>

      <section className="benefit-strip"><div><ShieldCheck/><span><strong>Quality selections</strong><small>Everyday essentials</small></span></div><div><Truck/><span><strong>Nationwide delivery</strong><small>Across Nigeria</small></span></div><div><MessageCircle/><span><strong>Easy ordering</strong><small>Order directly on WhatsApp</small></span></div><div><Heart/><span><strong>Customer first</strong><small>Here to help you choose</small></span></div></section>

      <section className="section featured-section" id="featured"><div className="section-heading"><div><span className="kicker">OUR MAIN COLLECTION</span><h2>Health & wellness <em>essentials.</em></h2></div><p>Supplements and everyday wellness products are at the heart of MOO'S. Explore a selection of our featured products.</p></div><div className="product-grid">{featuredProducts.map(p=><ProductCard key={p.id} product={p} navigate={navigate}/>)}</div><div className="center-action"><button className="btn btn-primary" onClick={()=>openCategory('health')}>Explore all supplements <ArrowRight size={16}/></button></div></section>

      <section className="section categories-section" id="categories"><div className="section-heading"><div><span className="kicker">MORE TO DISCOVER</span><h2>Shop by <em>category.</em></h2></div><p>Explore our supporting collections, thoughtfully selected to complement your everyday needs.</p></div><div className="category-grid">{categories.map((category,index)=><button className={`category-card category-${index}`} key={category.id} onClick={()=>openCategory(category.id)}><img src={category.image} alt={category.name} loading="lazy"/><span className="category-overlay"/><span className="category-content"><small>0{index+1} / COLLECTION</small><strong>{category.name}</strong><span>{category.note} <ArrowRight size={15}/></span></span></button>)}</div></section>

      <section className="explore-band"><div><span className="kicker">THE COMPLETE COLLECTION</span><h2>Looking for something <em>else?</em></h2><p>See all available products across health, baby care, beauty and accessories in one place.</p></div><button className="btn btn-primary" onClick={()=>navigate('catalogue','all')}>Explore all products <ArrowRight size={16}/></button></section>

      <section className="about-band" id="about"><div className="about-image"><img src="/images/baby-care-range.png" alt="Johnson's Baby care product collection"/></div><div className="about-copy"><span className="kicker">A STORE WITH YOU IN MIND</span><h2>Everyday essentials,<br/><em>made easier.</em></h2><p>MOO'S HEALTH & LIFESTYLE VENTURES is your shopping destination, with a focus on health and wellness supplements, alongside baby products, beauty and personal care, fragrances and ladies' accessories.</p><p>Our goal is to make quality everyday products accessible while providing helpful service and a convenient shopping experience.</p><a href={whatsappLink()} className="text-link" target="_blank" rel="noreferrer">Get in touch <ArrowRight size={16}/></a></div></section>

      <section className="review-callout"><div className="review-stars"><Star/><Star/><Star/><Star/><Star/></div><h2>Your experience <em>matters.</em></h2><p>We value your feedback. Have you shopped with us? Contact our team to share your experience.</p><a className="btn btn-primary" href={whatsappLink('sharing my customer feedback')} target="_blank" rel="noreferrer">Share your feedback <ArrowRight size={16}/></a></section>

      <section className="contact-section" id="contact"><div><span className="kicker">WE'RE HERE TO HELP</span><h2>Let's make your next<br/><em>order simple.</em></h2><p>Ask us about product availability, pricing and delivery to your location.</p></div><div className="contact-card"><div className="contact-row"><span>WhatsApp / Calls</span><strong>0806 245 6234</strong></div><div className="contact-row"><span>Email</span><strong>Denikeajagbe@gmail.com</strong></div><div className="contact-row"><span>Address</span><strong>Anayomi Oshodi Bus Stop, Denro/Ishashi Road, via Ojodu Abiodun, Berger, Lagos.</strong></div><div className="contact-row"><span>Operating hours</span><strong>24 hours / 7 days</strong></div><a className="btn btn-primary full-btn" href={whatsappLink()} target="_blank" rel="noreferrer"><MessageCircle size={17}/> Contact us on WhatsApp</a></div></section>
    </main>}

    {page === 'catalogue' && <Catalogue activeCategory={activeCategory} setActiveCategory={selectCatalogueCategory} query={query} setQuery={setQuery} navigate={navigate}/>}
    {page === 'product' && <ProductDetail product={currentProduct} navigate={navigate}/>}
    {page === 'notFound' && <ProductDetail product={null} navigate={navigate}/>}
    {page === 'policy' && <main className="policy-page"><div className="policy-content"><button className="back-link" onClick={()=>navigate('home')}><Home size={15}/> Back to home</button><span className="kicker">MOO'S CUSTOMER INFORMATION</span><h1>{policyContent[policy].title}</h1><p>{policyContent[policy].body}</p><p>For questions about this policy or an order, please contact our team on WhatsApp at 0806 245 6234.</p><a className="btn btn-primary" href={whatsappLink()} target="_blank" rel="noreferrer"><MessageCircle size={16}/> Contact us</a></div></main>}

    <Footer navigate={navigate}/>
    <a className={`floating-whatsapp${mobileWhatsAppObscured ? ' is-obscured' : ''}`} href={whatsappLink()} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp"><MessageCircle/></a>
  </>;
}
